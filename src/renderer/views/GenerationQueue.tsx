import React, { useState, useRef } from 'react';
import { Play, Pause, Square, Image, AlertCircle, Loader2 } from 'lucide-react';
import { useAppStore } from '../store';
import { generateAsset } from '../api';
import { AssetSpec } from '../types';

export function GenerationQueue() {
  const { assets, updateAsset, currentProject, apiKey, imageModel } = useAppStore();
  const [mode, setMode] = useState<'sequential' | 'parallel'>('sequential');
  const [parallelism, setParallelism] = useState(2);
  const [isRunning, setIsRunning] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const abortRef = useRef(false);

  const pendingAssets = assets.filter((a) => a.status === 'pending');
  const completedAssets = assets.filter((a) => a.status === 'completed');
  const failedAssets = assets.filter((a) => a.status === 'failed');
  const generatingAssets = assets.filter((a) => a.status === 'generating');

  // Track the first completed image per category for batch consistency
  const batchReferences = useRef<Record<string, string>>({});

  const generateOne = async (asset: AssetSpec, batchRef?: string) => {
    if (!currentProject) return;

    updateAsset(asset.id, { status: 'generating' });

    try {
      const result = await generateAsset({
        apiKey,
        model: imageModel,
        asset: {
          id: asset.id,
          subject: asset.subject,
          category: asset.category,
          width: asset.width,
          height: asset.height,
          backgroundType: asset.backgroundType,
          extraInstructions: asset.extraInstructions,
        },
        styleConfig: {
          description: currentProject.styleDescription,
          referenceImagePath: currentProject.styleReferenceImage,
          guidelines: currentProject.styleDescription,
        },
        outputDir: currentProject.outputFolder,
        batchReferenceImage: batchRef,
      });

      if (result.success) {
        updateAsset(asset.id, {
          status: 'completed',
          outputPath: result.outputPath,
          previewUrl: result.previewBase64
            ? `data:image/png;base64,${result.previewBase64}`
            : undefined,
        });
        // Store first successful image as batch reference for this category
        if (!batchReferences.current[asset.category] && result.previewBase64) {
          batchReferences.current[asset.category] = result.previewBase64;
        }
      } else {
        console.error(`[Assetify] Generation failed for ${asset.name}:`, result.error);
        updateAsset(asset.id, { status: 'failed', error: result.error });
      }
    } catch (err: any) {
      console.error(`[Assetify] Generation error for ${asset.name}:`, err);
      updateAsset(asset.id, { status: 'failed', error: err.message });
    }
  };

  const runSequential = async () => {
    // Group pending assets by category for batch consistency
    const byCategory: Record<string, AssetSpec[]> = {};
    for (const asset of pendingAssets) {
      if (!byCategory[asset.category]) byCategory[asset.category] = [];
      byCategory[asset.category].push(asset);
    }

    for (const [category, categoryAssets] of Object.entries(byCategory)) {
      for (const asset of categoryAssets) {
        if (abortRef.current) return;
        while (isPaused && !abortRef.current) {
          await new Promise((r) => setTimeout(r, 500));
        }
        const batchRef = batchReferences.current[category];
        await generateOne(asset, batchRef);
      }
    }
  };

  const runParallel = async () => {
    // Group by category, process categories sequentially but assets within a category in parallel
    const byCategory: Record<string, AssetSpec[]> = {};
    for (const asset of pendingAssets) {
      if (!byCategory[asset.category]) byCategory[asset.category] = [];
      byCategory[asset.category].push(asset);
    }

    for (const [category, categoryAssets] of Object.entries(byCategory)) {
      if (abortRef.current) return;

      // Generate first asset alone to establish batch reference
      const [first, ...rest] = categoryAssets;
      await generateOne(first, batchReferences.current[category]);

      if (rest.length === 0 || abortRef.current) continue;

      // Generate remaining in parallel using the batch reference
      const queue = [...rest];
      const workers = Array.from({ length: parallelism }, async () => {
        while (queue.length > 0 && !abortRef.current) {
          while (isPaused && !abortRef.current) {
            await new Promise((r) => setTimeout(r, 500));
          }
          const asset = queue.shift();
          if (asset) await generateOne(asset, batchReferences.current[category]);
        }
      });
      await Promise.all(workers);
    }
  };

  const handleStart = async () => {
    abortRef.current = false;
    batchReferences.current = {};
    setIsRunning(true);
    setIsPaused(false);

    if (mode === 'sequential') {
      await runSequential();
    } else {
      await runParallel();
    }

    setIsRunning(false);
  };

  const handlePause = () => setIsPaused(!isPaused);
  const handleStop = () => {
    abortRef.current = true;
    setIsRunning(false);
    setIsPaused(false);
  };

  const progress = assets.length > 0 ? (completedAssets.length / assets.length) * 100 : 0;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
          <Play className="w-5 h-5 text-accent" /> Generation Queue
        </h2>
        <p className="text-gray-500 mt-1">Generate all pending assets.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-3">
        <div className="card text-center py-4">
          <p className="text-2xl font-bold text-gray-800">{pendingAssets.length}</p>
          <p className="text-xs text-gray-500 mt-1">Pending</p>
        </div>
        <div className="card text-center py-4">
          <p className="text-2xl font-bold text-accent">{generatingAssets.length}</p>
          <p className="text-xs text-gray-500 mt-1">Generating</p>
        </div>
        <div className="card text-center py-4">
          <p className="text-2xl font-bold text-success">{completedAssets.length}</p>
          <p className="text-xs text-gray-500 mt-1">Completed</p>
        </div>
        <div className="card text-center py-4">
          <p className="text-2xl font-bold text-danger">{failedAssets.length}</p>
          <p className="text-xs text-gray-500 mt-1">Failed</p>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="card">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-gray-600">Progress</span>
          <span className="text-sm text-gray-500">{Math.round(progress)}%</span>
        </div>
        <div className="h-3 bg-surface-2 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-accent to-purple-400 rounded-full transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Controls */}
      <div className="card space-y-4">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <label className="text-sm font-medium text-gray-600">Mode:</label>
            <select
              value={mode}
              onChange={(e) => setMode(e.target.value as any)}
              className="input-field"
              disabled={isRunning}
            >
              <option value="sequential">Sequential</option>
              <option value="parallel">Parallel</option>
            </select>
          </div>

          {mode === 'parallel' && (
            <div className="flex items-center gap-2">
              <label className="text-sm font-medium text-gray-600">Workers:</label>
              <input
                type="number"
                min={1}
                max={8}
                value={parallelism}
                onChange={(e) => setParallelism(Number(e.target.value))}
                className="input-field w-16"
                disabled={isRunning}
              />
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          {!isRunning ? (
            <button
              onClick={handleStart}
              disabled={pendingAssets.length === 0}
              className="btn-primary flex items-center gap-2"
            >
              <Play className="w-4 h-4" />
              Start Generation
            </button>
          ) : (
            <>
              <button onClick={handlePause} className="btn-secondary flex items-center gap-2">
                <Pause className="w-4 h-4" />
                {isPaused ? 'Resume' : 'Pause'}
              </button>
              <button onClick={handleStop} className="btn-secondary flex items-center gap-2 text-danger border-danger/30">
                <Square className="w-4 h-4" />
                Stop
              </button>
            </>
          )}
        </div>
      </div>

      {/* Recently Generated Previews */}
      {completedAssets.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold text-gray-800 mb-3">Generated</h3>
          <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
            {completedAssets.slice(-12).map((asset) => (
              <div key={asset.id} className="card p-2.5">
                <div className="aspect-square rounded-xl bg-surface-1 overflow-hidden mb-1.5">
                  {asset.previewUrl ? (
                    <img src={asset.previewUrl} alt={asset.name} className="w-full h-full object-contain" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Image className="w-6 h-6 text-gray-300" />
                    </div>
                  )}
                </div>
                <p className="text-xs text-gray-600 truncate text-center">{asset.name}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Failed Assets */}
      {failedAssets.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold text-danger mb-3">Failed</h3>
          <div className="space-y-2">
            {failedAssets.map((asset) => (
              <div key={asset.id} className="card border-danger/20 bg-red-50/50 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-gray-800">{asset.name}</p>
                    <p className="text-xs text-danger mt-1 font-mono break-all">{asset.error || 'Unknown error'}</p>
                  </div>
                  <AlertCircle className="w-4 h-4 text-danger flex-shrink-0 mt-0.5" />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

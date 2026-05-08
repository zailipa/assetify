import React, { useState } from 'react';
import { Sparkles, Loader2, Check, Lightbulb } from 'lucide-react';
import { useAppStore } from '../store';
import { planAssets } from '../api';
import { AssetSpec } from '../types';
import { v4 as uuid } from 'uuid';

export function AssetPlanner() {
  const { apiKey, textModel, currentProject, setAssets, assets } = useAppStore();
  const [gameDescription, setGameDescription] = useState('');
  const [isPlanning, setIsPlanning] = useState(false);
  const [plannedAssets, setPlannedAssets] = useState<AssetSpec[]>([]);
  const [error, setError] = useState('');

  const handlePlan = async () => {
    if (!gameDescription || !apiKey) return;
    setIsPlanning(true);
    setError('');

    try {
      const result = await planAssets({
        apiKey,
        model: textModel,
        gameDescription,
        styleDescription: currentProject?.styleDescription || '',
      });

      console.log('[Assetify] Plan response:', JSON.stringify(result, null, 2));

      const specs: AssetSpec[] = result.categories.flatMap((cat) =>
        cat.assets.map((a) => ({
          id: uuid(),
          name: a.name,
          category: cat.name,
          subject: a.subject,
          width: a.width,
          height: a.height,
          backgroundType: a.backgroundType as AssetSpec['backgroundType'],
          priority: a.priority as AssetSpec['priority'],
          extraInstructions: a.extraInstructions,
          status: 'pending' as const,
        }))
      );

      setPlannedAssets(specs);
    } catch (err: any) {
      console.error('[Assetify] Plan error:', err);
      setError(err.message || 'Planning failed');
    } finally {
      setIsPlanning(false);
    }
  };

  const handleApprove = () => {
    setAssets([...assets, ...plannedAssets]);
    setPlannedAssets([]);
    setGameDescription('');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-accent" /> AI Asset Planner
        </h2>
        <p className="text-gray-500 mt-1">
          Describe your game and the AI will propose a complete asset list.
        </p>
      </div>

      {/* Input */}
      <div className="card space-y-4">
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <Lightbulb className="w-4 h-4 text-warning" />
          <span>Tip: Be specific about art style, game mechanics, and what assets you need.</span>
        </div>
        <textarea
          value={gameDescription}
          onChange={(e) => setGameDescription(e.target.value)}
          placeholder="Describe your game... e.g., A cozy cafe management game with animal characters. The player brews magical drinks and serves forest creatures. Needs characters, UI elements, food items, and cafe decorations. Pixel art style like Stardew Valley."
          rows={5}
          className="input-field w-full resize-none"
        />
        <button
          onClick={handlePlan}
          disabled={isPlanning || !gameDescription}
          className="btn-primary flex items-center gap-2"
        >
          {isPlanning ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Sparkles className="w-4 h-4" />
          )}
          {isPlanning ? 'Planning...' : 'Generate Asset Plan'}
        </button>
      </div>

      {error && (
        <div className="card border-danger/30 bg-red-50 text-danger text-sm">{error}</div>
      )}

      {/* Planned Assets Preview */}
      {plannedAssets.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-800">
              Proposed Assets ({plannedAssets.length})
            </h3>
            <button onClick={handleApprove} className="btn-primary flex items-center gap-2">
              <Check className="w-4 h-4" />
              Approve & Add All
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {Object.entries(
              plannedAssets.reduce((acc, a) => {
                if (!acc[a.category]) acc[a.category] = [];
                acc[a.category].push(a);
                return acc;
              }, {} as Record<string, AssetSpec[]>)
            ).map(([category, catAssets]) => (
              <div key={category} className="card">
                <h4 className="font-semibold text-accent mb-2 text-sm uppercase tracking-wide">{category}</h4>
                <ul className="space-y-1.5">
                  {catAssets.map((a) => (
                    <li key={a.id} className="text-sm text-gray-600 flex justify-between items-center">
                      <span className="truncate mr-2">{a.name}</span>
                      <span className="text-xs text-gray-400 bg-surface-1 px-2 py-0.5 rounded-full flex-shrink-0">
                        {a.width}×{a.height}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

import React, { useState } from 'react';
import { X, Download, RotateCcw, Sun, Palette, Contrast } from 'lucide-react';
import { AssetSpec } from '../types';

interface ImagePreviewProps {
  asset: AssetSpec;
  onClose: () => void;
}

export function ImagePreview({ asset, onClose }: ImagePreviewProps) {
  const [hue, setHue] = useState(0);
  const [saturation, setSaturation] = useState(100);
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [showFilters, setShowFilters] = useState(false);

  const filterStyle = {
    filter: `hue-rotate(${hue}deg) saturate(${saturation}%) brightness(${brightness}%) contrast(${contrast}%)`,
  };

  const resetFilters = () => {
    setHue(0);
    setSaturation(100);
    setBrightness(100);
    setContrast(100);
  };

  const handleDownload = () => {
    if (!asset.previewUrl) return;
    const link = document.createElement('a');
    link.href = asset.previewUrl;
    link.download = `${asset.name}.png`;
    link.click();
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50" onClick={onClose}>
      <div
        className="bg-white rounded-3xl shadow-2xl max-w-4xl w-full mx-4 max-h-[90vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-surface-3/50">
          <div>
            <h3 className="font-semibold text-gray-800">{asset.name}</h3>
            <p className="text-xs text-gray-400 mt-0.5">
              {asset.category} · {asset.width}×{asset.height}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`p-2 rounded-lg transition-colors ${showFilters ? 'bg-accent-light text-accent' : 'text-gray-400 hover:text-gray-600 hover:bg-surface-1'}`}
            >
              <Palette className="w-4 h-4" />
            </button>
            <button onClick={handleDownload} className="p-2 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-surface-1 transition-colors">
              <Download className="w-4 h-4" />
            </button>
            <button onClick={onClose} className="p-2 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-surface-1 transition-colors">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex flex-1 min-h-0">
          {/* Image */}
          <div className="flex-1 flex items-center justify-center p-8 bg-[#f0f0f0] bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAiIGhlaWdodD0iMjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHJlY3Qgd2lkdGg9IjEwIiBoZWlnaHQ9IjEwIiBmaWxsPSIjZTBlMGUwIi8+PHJlY3QgeD0iMTAiIHk9IjEwIiB3aWR0aD0iMTAiIGhlaWdodD0iMTAiIGZpbGw9IiNlMGUwZTAiLz48L3N2Zz4=')]">
            {asset.previewUrl ? (
              <img
                src={asset.previewUrl}
                alt={asset.name}
                className="max-w-full max-h-[60vh] object-contain rounded-lg shadow-lg"
                style={filterStyle}
              />
            ) : (
              <div className="text-gray-400 text-sm">No preview available</div>
            )}
          </div>

          {/* Filters Panel */}
          {showFilters && (
            <div className="w-64 border-l border-surface-3/50 p-5 space-y-5 overflow-y-auto">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-semibold text-gray-700">Adjustments</h4>
                <button onClick={resetFilters} className="text-xs text-accent hover:underline flex items-center gap-1">
                  <RotateCcw className="w-3 h-3" />
                  Reset
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-medium text-gray-500 flex items-center gap-1.5">
                      <Palette className="w-3 h-3" /> Hue
                    </label>
                    <span className="text-xs text-gray-400">{hue}°</span>
                  </div>
                  <input
                    type="range"
                    min={-180}
                    max={180}
                    value={hue}
                    onChange={(e) => setHue(Number(e.target.value))}
                    className="w-full accent-accent"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-medium text-gray-500 flex items-center gap-1.5">
                      <Palette className="w-3 h-3" /> Saturation
                    </label>
                    <span className="text-xs text-gray-400">{saturation}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={200}
                    value={saturation}
                    onChange={(e) => setSaturation(Number(e.target.value))}
                    className="w-full accent-accent"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-medium text-gray-500 flex items-center gap-1.5">
                      <Sun className="w-3 h-3" /> Brightness
                    </label>
                    <span className="text-xs text-gray-400">{brightness}%</span>
                  </div>
                  <input
                    type="range"
                    min={50}
                    max={150}
                    value={brightness}
                    onChange={(e) => setBrightness(Number(e.target.value))}
                    className="w-full accent-accent"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-medium text-gray-500 flex items-center gap-1.5">
                      <Contrast className="w-3 h-3" /> Contrast
                    </label>
                    <span className="text-xs text-gray-400">{contrast}%</span>
                  </div>
                  <input
                    type="range"
                    min={50}
                    max={150}
                    value={contrast}
                    onChange={(e) => setContrast(Number(e.target.value))}
                    className="w-full accent-accent"
                  />
                </div>
              </div>

              <p className="text-xs text-gray-400 pt-2 border-t border-surface-3/50">
                Adjustments are preview-only. Export applies filters to the saved file.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

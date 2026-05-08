import React, { useState } from 'react';
import { CheckCircle2, Clock, Loader2, AlertCircle, Image, ZoomIn } from 'lucide-react';
import { AssetSpec } from '../types';
import { useAppStore } from '../store';
import { ImagePreview } from './ImagePreview';

interface AssetCardProps {
  asset: AssetSpec;
  listMode?: boolean;
}

const statusConfig = {
  pending: { icon: <Clock className="w-3.5 h-3.5" />, color: 'text-gray-400', bg: 'bg-gray-100' },
  generating: { icon: <Loader2 className="w-3.5 h-3.5 animate-spin" />, color: 'text-accent', bg: 'bg-accent-light' },
  completed: { icon: <CheckCircle2 className="w-3.5 h-3.5" />, color: 'text-success', bg: 'bg-emerald-50' },
  failed: { icon: <AlertCircle className="w-3.5 h-3.5" />, color: 'text-danger', bg: 'bg-red-50' },
};

const priorityColors = {
  high: 'bg-red-100 text-red-600',
  medium: 'bg-amber-100 text-amber-600',
  low: 'bg-gray-100 text-gray-500',
};

export function AssetCard({ asset, listMode }: AssetCardProps) {
  const { selectedAssets, toggleAssetSelection } = useAppStore();
  const isSelected = selectedAssets.has(asset.id);
  const status = statusConfig[asset.status];
  const [showPreview, setShowPreview] = useState(false);

  const handleClick = (e: React.MouseEvent) => {
    if (asset.previewUrl) {
      setShowPreview(true);
    } else {
      toggleAssetSelection(asset.id);
    }
  };

  const handleSelect = (e: React.MouseEvent) => {
    e.stopPropagation();
    toggleAssetSelection(asset.id);
  };

  if (listMode) {
    return (
      <>
        <div
          onClick={handleClick}
          className={`card flex items-center gap-4 cursor-pointer p-3.5 ${
            isSelected ? 'border-accent ring-2 ring-accent/20' : ''
          }`}
        >
          {/* Checkbox */}
          <div
            onClick={handleSelect}
            className={`w-5 h-5 rounded-md border-2 flex items-center justify-center flex-shrink-0 transition-colors ${
              isSelected ? 'bg-accent border-accent' : 'border-surface-4 hover:border-accent/50'
            }`}
          >
            {isSelected && <CheckCircle2 className="w-3 h-3 text-white" />}
          </div>

          {/* Preview */}
          <div className="w-11 h-11 rounded-xl bg-surface-1 flex items-center justify-center overflow-hidden flex-shrink-0 relative group">
            {asset.previewUrl ? (
              <>
                <img src={asset.previewUrl} alt={asset.name} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <ZoomIn className="w-4 h-4 text-white" />
                </div>
              </>
            ) : (
              <Image className="w-5 h-5 text-gray-300" />
            )}
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-700 truncate">{asset.name}</p>
            <p className="text-xs text-gray-400 truncate">{asset.subject}</p>
          </div>

          {/* Meta */}
          <span className="text-xs text-gray-500 bg-surface-1 px-2.5 py-1 rounded-full">
            {asset.category}
          </span>
          <span className="text-xs text-gray-400">
            {asset.width}×{asset.height}
          </span>
          <span className={`text-xs px-2 py-0.5 rounded-full ${priorityColors[asset.priority]}`}>
            {asset.priority}
          </span>
          <div className={`p-1 rounded-full ${status.bg} ${status.color}`}>
            {status.icon}
          </div>
        </div>
        {showPreview && <ImagePreview asset={asset} onClose={() => setShowPreview(false)} />}
      </>
    );
  }

  return (
    <>
      <div
        onClick={handleClick}
        className={`card cursor-pointer p-3 ${
          isSelected ? 'border-accent ring-2 ring-accent/20' : ''
        }`}
      >
        {/* Preview */}
        <div className="aspect-square rounded-xl bg-surface-1 flex items-center justify-center overflow-hidden mb-3 relative group">
          {asset.previewUrl ? (
            <>
              <img src={asset.previewUrl} alt={asset.name} className="w-full h-full object-contain" />
              <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center rounded-xl">
                <ZoomIn className="w-6 h-6 text-white" />
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center gap-1">
              <Image className="w-8 h-8 text-gray-300" />
            </div>
          )}
        </div>

        {/* Info */}
        <div className="flex items-start justify-between">
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-gray-700 truncate">{asset.name}</p>
            <span className="text-xs text-gray-400">{asset.category}</span>
          </div>
          <div className={`p-1 rounded-full ${status.bg} ${status.color} ml-2`}>
            {status.icon}
          </div>
        </div>
      </div>
      {showPreview && <ImagePreview asset={asset} onClose={() => setShowPreview(false)} />}
    </>
  );
}

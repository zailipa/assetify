import React, { useState } from 'react';
import { X, Plus } from 'lucide-react';
import { useAppStore } from '../store';
import { AssetSpec } from '../types';
import { v4 as uuid } from 'uuid';

interface AddAssetModalProps {
  onClose: () => void;
}

export function AddAssetModal({ onClose }: AddAssetModalProps) {
  const { addAsset } = useAppStore();
  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [subject, setSubject] = useState('');
  const [width, setWidth] = useState(512);
  const [height, setHeight] = useState(512);
  const [backgroundType, setBackgroundType] = useState<AssetSpec['backgroundType']>('transparent');
  const [priority, setPriority] = useState<AssetSpec['priority']>('medium');
  const [extraInstructions, setExtraInstructions] = useState('');

  const handleAdd = () => {
    if (!name || !subject) return;

    const asset: AssetSpec = {
      id: uuid(),
      name,
      category: category || 'Uncategorized',
      subject,
      width,
      height,
      backgroundType,
      priority,
      extraInstructions,
      status: 'pending',
    };

    addAsset(asset);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/20 backdrop-blur-sm flex items-center justify-center z-50" onClick={onClose}>
      <div
        className="bg-white border border-surface-3/60 rounded-3xl p-6 w-full max-w-lg space-y-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
            <Plus className="w-5 h-5 text-accent" />
            Add Asset
          </h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 p-1 rounded-lg hover:bg-surface-1 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="col-span-2">
            <label className="text-xs font-medium text-gray-500 mb-1.5 block">Name</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., hero_idle"
              className="input-field w-full"
            />
          </div>

          <div>
            <label className="text-xs font-medium text-gray-500 mb-1.5 block">Category</label>
            <input
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="e.g., Characters"
              className="input-field w-full"
            />
          </div>

          <div>
            <label className="text-xs font-medium text-gray-500 mb-1.5 block">Priority</label>
            <select value={priority} onChange={(e) => setPriority(e.target.value as any)} className="input-field w-full">
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>

          <div className="col-span-2">
            <label className="text-xs font-medium text-gray-500 mb-1.5 block">Subject (what to generate)</label>
            <textarea
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="e.g., A warrior cat character in idle pose, facing right, wearing leather armor"
              rows={3}
              className="input-field w-full resize-none"
            />
          </div>

          <div>
            <label className="text-xs font-medium text-gray-500 mb-1.5 block">Width</label>
            <input
              type="number"
              value={width}
              onChange={(e) => setWidth(Number(e.target.value))}
              className="input-field w-full"
            />
          </div>

          <div>
            <label className="text-xs font-medium text-gray-500 mb-1.5 block">Height</label>
            <input
              type="number"
              value={height}
              onChange={(e) => setHeight(Number(e.target.value))}
              className="input-field w-full"
            />
          </div>

          <div>
            <label className="text-xs font-medium text-gray-500 mb-1.5 block">Background</label>
            <select
              value={backgroundType}
              onChange={(e) => setBackgroundType(e.target.value as any)}
              className="input-field w-full"
            >
              <option value="transparent">Transparent</option>
              <option value="solid">Solid Color</option>
              <option value="scene">Scene/Environment</option>
            </select>
          </div>

          <div className="col-span-2">
            <label className="text-xs font-medium text-gray-500 mb-1.5 block">Extra Instructions (optional)</label>
            <input
              value={extraInstructions}
              onChange={(e) => setExtraInstructions(e.target.value)}
              placeholder="e.g., No text, centered composition"
              className="input-field w-full"
            />
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button onClick={onClose} className="btn-secondary">
            Cancel
          </button>
          <button onClick={handleAdd} disabled={!name || !subject} className="btn-primary">
            Add Asset
          </button>
        </div>
      </div>
    </div>
  );
}

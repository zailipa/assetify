import React, { useState } from 'react';
import { Plus, Trash2, LayoutGrid, List, Image } from 'lucide-react';
import { useAppStore } from '../store';
import { AssetSpec } from '../types';
import { v4 as uuid } from 'uuid';
import { AssetCard } from '../components/AssetCard';
import { AddAssetModal } from '../components/AddAssetModal';

export function AssetList() {
  const { assets, view, setView, removeAsset, selectedAssets, clearSelection } = useAppStore();
  const [showAddModal, setShowAddModal] = useState(false);
  const [filter, setFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');

  const categories = [...new Set(assets.map((a) => a.category))];

  const filteredAssets = assets.filter((a) => {
    const matchesSearch =
      !filter ||
      a.name.toLowerCase().includes(filter.toLowerCase()) ||
      a.subject.toLowerCase().includes(filter.toLowerCase());
    const matchesCategory = categoryFilter === 'all' || a.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const handleDeleteSelected = () => {
    selectedAssets.forEach((id) => removeAsset(id));
    clearSelection();
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            <LayoutGrid className="w-5 h-5 text-accent" /> Assets
          </h2>
          <p className="text-gray-500 text-sm mt-0.5">{assets.length} assets defined</p>
        </div>
        <div className="flex items-center gap-2">
          {selectedAssets.size > 0 && (
            <button onClick={handleDeleteSelected} className="btn-secondary flex items-center gap-2 text-danger border-danger/30">
              <Trash2 className="w-4 h-4" />
              Delete ({selectedAssets.size})
            </button>
          )}
          <button onClick={() => setShowAddModal(true)} className="btn-primary flex items-center gap-2">
            <Plus className="w-4 h-4" />
            Add Asset
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3">
        <input
          type="text"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          placeholder="Search assets..."
          className="input-field flex-1"
        />
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="input-field"
        >
          <option value="all">All Categories</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <div className="flex bg-white border border-surface-3 rounded-xl overflow-hidden">
          <button
            onClick={() => setView('grid')}
            className={`p-2.5 transition-colors ${view === 'grid' ? 'bg-accent-light text-accent' : 'text-gray-400 hover:text-gray-600'}`}
          >
            <LayoutGrid className="w-4 h-4" />
          </button>
          <button
            onClick={() => setView('list')}
            className={`p-2.5 transition-colors ${view === 'list' ? 'bg-accent-light text-accent' : 'text-gray-400 hover:text-gray-600'}`}
          >
            <List className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Empty state */}
      {filteredAssets.length === 0 ? (
        <div className="card flex flex-col items-center justify-center py-20 text-gray-400">
          <Image className="w-12 h-12 text-surface-4 mb-3" />
          <p className="text-lg font-medium text-gray-500">No assets yet</p>
          <p className="text-sm mt-1">Add assets manually or use the AI Planner</p>
        </div>
      ) : view === 'grid' ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
          {filteredAssets.map((asset) => (
            <AssetCard key={asset.id} asset={asset} />
          ))}
        </div>
      ) : (
        <div className="space-y-2">
          {filteredAssets.map((asset) => (
            <AssetCard key={asset.id} asset={asset} listMode />
          ))}
        </div>
      )}

      {showAddModal && <AddAssetModal onClose={() => setShowAddModal(false)} />}
    </div>
  );
}

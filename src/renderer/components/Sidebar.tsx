import React from 'react';
import {
  FolderOpen,
  Sparkles,
  LayoutGrid,
  Play,
  Settings,
  Wand2,
} from 'lucide-react';

interface SidebarProps {
  currentPage: string;
  onNavigate: (page: any) => void;
  hasProject: boolean;
}

const navItems = [
  { id: 'setup', label: 'Project', icon: FolderOpen },
  { id: 'planner', label: 'AI Planner', icon: Sparkles },
  { id: 'assets', label: 'Assets', icon: LayoutGrid },
  { id: 'generate', label: 'Generate', icon: Play },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export function Sidebar({ currentPage, onNavigate, hasProject }: SidebarProps) {
  return (
    <aside className="w-60 bg-white/80 backdrop-blur-xl border-r border-surface-3/50 flex flex-col h-full">
      {/* Spacer for macOS traffic lights */}
      <div className="h-10 flex-shrink-0" style={{ WebkitAppRegion: 'drag' } as any} />

      {/* App title */}
      <div className="px-5 pb-5 pt-1 flex items-center gap-2.5">
        <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-accent to-purple-400 flex items-center justify-center shadow-sm">
          <Wand2 className="w-4 h-4 text-white" />
        </div>
        <h1 className="text-lg font-bold bg-gradient-to-r from-accent to-purple-500 bg-clip-text text-transparent">
          Assetify
        </h1>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentPage === item.id;
          const isDisabled = item.id !== 'setup' && item.id !== 'settings' && !hasProject;

          return (
            <button
              key={item.id}
              onClick={() => !isDisabled && onNavigate(item.id)}
              disabled={isDisabled}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                isActive
                  ? 'bg-accent-light text-accent shadow-sm'
                  : isDisabled
                  ? 'text-gray-300 cursor-not-allowed'
                  : 'text-gray-500 hover:text-gray-800 hover:bg-surface-1'
              }`}
            >
              <Icon className="w-4 h-4" />
              {item.label}
            </button>
          );
        })}
      </nav>

      {/* Status */}
      <div className="p-5 border-t border-surface-3/50">
        <div className="flex items-center gap-2 text-xs text-gray-400">
          <div className="w-2 h-2 rounded-full bg-success animate-pulse" />
          Engine ready
        </div>
      </div>
    </aside>
  );
}

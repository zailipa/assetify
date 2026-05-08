import React, { useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { ProjectSetup } from './views/ProjectSetup';
import { AssetPlanner } from './views/AssetPlanner';
import { AssetList } from './views/AssetList';
import { GenerationQueue } from './views/GenerationQueue';
import { Settings } from './views/Settings';
import { useAppStore } from './store';

type Page = 'setup' | 'planner' | 'assets' | 'generate' | 'settings';

export default function App() {
  const [page, setPage] = useState<Page>('setup');
  const currentProject = useAppStore((s) => s.currentProject);

  return (
    <div className="flex h-screen">
      <Sidebar currentPage={page} onNavigate={setPage} hasProject={!!currentProject} />
      <div className="flex-1 flex flex-col min-w-0">
        {/* Titlebar drag region */}
        <div className="h-10 flex-shrink-0" style={{ WebkitAppRegion: 'drag' } as any} />
        {/* Scrollable content */}
        <main className="flex-1 overflow-y-auto px-8 pb-8">
          {page === 'setup' && <ProjectSetup onComplete={() => setPage('assets')} />}
          {page === 'planner' && <AssetPlanner />}
          {page === 'assets' && <AssetList />}
          {page === 'generate' && <GenerationQueue />}
          {page === 'settings' && <Settings />}
        </main>
      </div>
    </div>
  );
}

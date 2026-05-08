import { create } from 'zustand';
import { AssetSpec, AssetCategory, GenerationJob, Project, ViewMode } from './types';

interface AppStore {
  // Project
  currentProject: Project | null;
  setProject: (project: Project | null) => void;

  // Assets
  assets: AssetSpec[];
  categories: AssetCategory[];
  setAssets: (assets: AssetSpec[]) => void;
  setCategories: (categories: AssetCategory[]) => void;
  addAsset: (asset: AssetSpec) => void;
  updateAsset: (id: string, updates: Partial<AssetSpec>) => void;
  removeAsset: (id: string) => void;
  addCategory: (category: AssetCategory) => void;

  // Generation
  generationJob: GenerationJob | null;
  setGenerationJob: (job: GenerationJob | null) => void;
  updateJobProgress: (progress: number, currentAsset?: string) => void;

  // UI
  view: ViewMode;
  setView: (view: ViewMode) => void;
  selectedAssets: Set<string>;
  toggleAssetSelection: (id: string) => void;
  selectAll: () => void;
  clearSelection: () => void;

  // Settings
  apiKey: string;
  setApiKey: (key: string) => void;
  imageModel: string;
  setImageModel: (model: string) => void;
  textModel: string;
  setTextModel: (model: string) => void;
}

export const useAppStore = create<AppStore>((set, get) => ({
  // Project
  currentProject: null,
  setProject: (project) => set({ currentProject: project }),

  // Assets
  assets: [],
  categories: [],
  setAssets: (assets) => set({ assets }),
  setCategories: (categories) => set({ categories }),
  addAsset: (asset) => set((state) => ({ assets: [...state.assets, asset] })),
  updateAsset: (id, updates) =>
    set((state) => ({
      assets: state.assets.map((a) => (a.id === id ? { ...a, ...updates } : a)),
    })),
  removeAsset: (id) =>
    set((state) => ({
      assets: state.assets.filter((a) => a.id !== id),
      selectedAssets: new Set([...state.selectedAssets].filter((s) => s !== id)),
    })),
  addCategory: (category) =>
    set((state) => ({ categories: [...state.categories, category] })),

  // Generation
  generationJob: null,
  setGenerationJob: (job) => set({ generationJob: job }),
  updateJobProgress: (progress, currentAsset) =>
    set((state) => ({
      generationJob: state.generationJob
        ? { ...state.generationJob, progress, currentAsset }
        : null,
    })),

  // UI
  view: 'grid',
  setView: (view) => set({ view }),
  selectedAssets: new Set<string>(),
  toggleAssetSelection: (id) =>
    set((state) => {
      const next = new Set(state.selectedAssets);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return { selectedAssets: next };
    }),
  selectAll: () =>
    set((state) => ({
      selectedAssets: new Set(state.assets.map((a) => a.id)),
    })),
  clearSelection: () => set({ selectedAssets: new Set() }),

  // Settings
  apiKey: '',
  setApiKey: (apiKey) => set({ apiKey }),
  imageModel: 'gemini-2.0-pro-preview-image-generation',
  setImageModel: (imageModel) => set({ imageModel }),
  textModel: 'gemini-2.5-pro',
  setTextModel: (textModel) => set({ textModel }),
}));

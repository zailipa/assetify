export interface Project {
  id: string;
  name: string;
  outputFolder: string;
  styleDescription: string;
  styleReferenceImage?: string;
  apiKey: string;
  model: string;
  createdAt: string;
  updatedAt: string;
}

export interface AssetSpec {
  id: string;
  name: string;
  category: string;
  subject: string;
  width: number;
  height: number;
  backgroundType: 'transparent' | 'solid' | 'scene';
  priority: 'high' | 'medium' | 'low';
  extraInstructions: string;
  status: 'pending' | 'generating' | 'completed' | 'failed';
  outputPath?: string;
  previewUrl?: string;
  error?: string;
}

export interface AssetCategory {
  id: string;
  name: string;
  description: string;
  assets: AssetSpec[];
}

export interface GenerationJob {
  id: string;
  projectId: string;
  assets: AssetSpec[];
  mode: 'sequential' | 'parallel';
  parallelism: number;
  status: 'idle' | 'running' | 'paused' | 'completed' | 'failed';
  progress: number;
  total: number;
  currentAsset?: string;
  startedAt?: string;
  completedAt?: string;
}

export interface StyleConfig {
  description: string;
  referenceImagePath?: string;
  palette?: string[];
  guidelines: string;
}

export type ViewMode = 'grid' | 'list';

export interface AppState {
  currentProject: Project | null;
  assets: AssetSpec[];
  categories: AssetCategory[];
  generationJob: GenerationJob | null;
  view: ViewMode;
}

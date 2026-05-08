const API_BASE = 'http://localhost:9821';

export interface GenerateRequest {
  apiKey: string;
  model: string;
  asset: {
    id: string;
    subject: string;
    category: string;
    width: number;
    height: number;
    backgroundType: string;
    extraInstructions: string;
  };
  styleConfig: {
    description: string;
    referenceImagePath?: string;
    guidelines: string;
  };
  outputDir: string;
  batchReferenceImage?: string; // base64 of first asset in batch for consistency
}

export interface PlanRequest {
  apiKey: string;
  model: string;
  gameDescription: string;
  styleDescription: string;
}

export interface PlanResponse {
  categories: Array<{
    name: string;
    description: string;
    assets: Array<{
      name: string;
      subject: string;
      width: number;
      height: number;
      backgroundType: string;
      priority: string;
      extraInstructions: string;
    }>;
  }>;
}

export interface GenerateResponse {
  success: boolean;
  assetId: string;
  outputPath?: string;
  previewBase64?: string;
  error?: string;
}

export interface StyleRefResponse {
  success: boolean;
  outputPath?: string;
  previewBase64?: string;
  error?: string;
}

export async function planAssets(request: PlanRequest): Promise<PlanResponse> {
  const res = await fetch(`${API_BASE}/plan`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(request),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function generateAsset(request: GenerateRequest): Promise<GenerateResponse> {
  const res = await fetch(`${API_BASE}/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(request),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function generateStyleReference(request: {
  apiKey: string;
  model: string;
  styleDescription: string;
  outputDir: string;
}): Promise<StyleRefResponse> {
  const res = await fetch(`${API_BASE}/generate-style-reference`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(request),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function healthCheck(): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE}/health`);
    return res.ok;
  } catch {
    return false;
  }
}

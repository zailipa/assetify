import React from 'react';
import { Key, Cpu, MessageSquare, Settings as SettingsIcon } from 'lucide-react';
import { useAppStore } from '../store';

export function Settings() {
  const { apiKey, setApiKey, imageModel, setImageModel, textModel, setTextModel } = useAppStore();

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
          <SettingsIcon className="w-5 h-5 text-accent" /> Settings
        </h2>
        <p className="text-gray-500 mt-1">Configure your generation engine.</p>
      </div>

      <div className="card space-y-5">
        <div className="space-y-2">
          <label className="text-sm font-semibold text-gray-600 flex items-center gap-2">
            <Key className="w-3.5 h-3.5 text-accent" />
            Gemini API Key
          </label>
          <input
            type="password"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder="AIza..."
            className="input-field w-full"
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-semibold text-gray-600 flex items-center gap-2">
            <Cpu className="w-3.5 h-3.5 text-accent" />
            Image Generation Model
          </label>
          <select value={imageModel} onChange={(e) => setImageModel(e.target.value)} className="input-field w-full">
            <optgroup label="Gemini (Native Image Gen)">
              <option value="gemini-2.0-pro-preview-image-generation">Gemini 2.0 Pro</option>
              <option value="gemini-2.0-flash-preview-image-generation">Gemini 2.0 Flash</option>
              <option value="gemini-2.5-flash-preview-image-generation">Gemini 2.5 Flash</option>
              <option value="gemini-2.5-pro-preview-image-generation">Gemini 2.5 Pro</option>
              <option value="gemini-3-pro-image-preview">Gemini 3 Pro</option>
              <option value="gemini-3.1-flash-image-preview">Gemini 3.1 Flash</option>
            </optgroup>
            <optgroup label="Imagen">
              <option value="imagen-4.0-generate-preview-05-20">Imagen 4</option>
              <option value="imagen-4.0-fast-generate-preview-05-20">Imagen 4 Fast</option>
              <option value="imagen-4.0-ultra-generate-preview-05-20">Imagen 4 Ultra</option>
              <option value="imagen-3.0-generate-002">Imagen 3 (002)</option>
              <option value="imagen-3.0-generate-001">Imagen 3 (001)</option>
              <option value="imagen-3.0-fast-generate-001">Imagen 3 Fast</option>
            </optgroup>
          </select>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-semibold text-gray-600 flex items-center gap-2">
            <MessageSquare className="w-3.5 h-3.5 text-accent" />
            Text Model (AI Planner)
          </label>
          <select value={textModel} onChange={(e) => setTextModel(e.target.value)} className="input-field w-full">
            <optgroup label="Gemini 2.5">
              <option value="gemini-2.5-pro">Gemini 2.5 Pro</option>
              <option value="gemini-2.5-flash">Gemini 2.5 Flash</option>
            </optgroup>
            <optgroup label="Gemini 2.0">
              <option value="gemini-2.0-pro">Gemini 2.0 Pro</option>
              <option value="gemini-2.0-flash">Gemini 2.0 Flash</option>
            </optgroup>
            <optgroup label="Gemini 3">
              <option value="gemini-3-pro">Gemini 3 Pro</option>
              <option value="gemini-3.1-flash">Gemini 3.1 Flash</option>
            </optgroup>
          </select>
          <p className="text-xs text-gray-400">Used for generating asset lists from game descriptions.</p>
        </div>
      </div>
    </div>
  );
}

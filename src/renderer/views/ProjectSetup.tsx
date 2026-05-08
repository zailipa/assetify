import React, { useState } from 'react';
import { FolderOpen, Key, Cpu, MessageSquare, Rocket } from 'lucide-react';
import { useAppStore } from '../store';
import { v4 as uuid } from 'uuid';
import { Project } from '../types';

declare global {
  interface Window {
    electronAPI: {
      selectFolder: () => Promise<string | null>;
      getAppPath: () => Promise<string>;
    };
  }
}

interface ProjectSetupProps {
  onComplete: () => void;
}

export function ProjectSetup({ onComplete }: ProjectSetupProps) {
  const { setProject, apiKey, setApiKey, imageModel, setImageModel, textModel, setTextModel } = useAppStore();
  const [name, setName] = useState('');
  const [outputFolder, setOutputFolder] = useState('');
  const [styleDescription, setStyleDescription] = useState('');

  const handleSelectFolder = async () => {
    const folder = await window.electronAPI.selectFolder();
    if (folder) setOutputFolder(folder);
  };

  const handleCreate = () => {
    if (!name || !outputFolder || !apiKey) return;

    const project: Project = {
      id: uuid(),
      name,
      outputFolder,
      styleDescription,
      apiKey,
      model: imageModel,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    setProject(project);
    onComplete();
  };

  const isValid = name && outputFolder && apiKey;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div className="text-center space-y-2 pb-2">
        <h2 className="text-2xl font-bold text-gray-800">Create a New Project</h2>
        <p className="text-gray-500">
          Set up your asset generation project and point it at your Unity Assets folder.
        </p>
      </div>

      {/* Project Name */}
      <div className="card space-y-3">
        <label className="text-sm font-semibold text-gray-600">Project Name</label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="My Game Assets"
          className="input-field w-full"
        />
      </div>

      {/* Output Folder */}
      <div className="card space-y-3">
        <label className="text-sm font-semibold text-gray-600">Output Folder</label>
        <div className="flex gap-2">
          <input
            type="text"
            value={outputFolder}
            onChange={(e) => setOutputFolder(e.target.value)}
            placeholder="/path/to/UnityProject/Assets/Sprites"
            className="input-field flex-1"
          />
          <button onClick={handleSelectFolder} className="btn-secondary flex items-center gap-2">
            <FolderOpen className="w-4 h-4" />
            Browse
          </button>
        </div>
      </div>

      {/* API Key */}
      <div className="card space-y-3">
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
        <p className="text-xs text-gray-400">
          Get one from Google AI Studio or use your Vertex AI key.
        </p>
      </div>

      {/* Models */}
      <div className="card space-y-4">
        <div className="space-y-3">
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

        <div className="space-y-3">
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
          <p className="text-xs text-gray-400">
            Used for generating asset lists from game descriptions.
          </p>
        </div>
      </div>

      {/* Style Description */}
      <div className="card space-y-3">
        <label className="text-sm font-semibold text-gray-600">
          Art Style Description <span className="text-gray-400 font-normal">(optional)</span>
        </label>
        <textarea
          value={styleDescription}
          onChange={(e) => setStyleDescription(e.target.value)}
          placeholder="e.g., Pixel art in the style of Stardew Valley, 16-bit color palette, hard edges, no anti-aliasing..."
          rows={4}
          className="input-field w-full resize-none"
        />
        <p className="text-xs text-gray-400">
          Describe the visual style for all generated assets. Leave blank to define per-asset.
        </p>
      </div>

      {/* Create Button */}
      <button
        onClick={handleCreate}
        disabled={!isValid}
        className={`btn-primary w-full py-3.5 text-base flex items-center justify-center gap-2 ${!isValid ? 'opacity-50 cursor-not-allowed' : ''}`}
      >
        <Rocket className="w-4 h-4" />
        Create Project
      </button>
    </div>
  );
}

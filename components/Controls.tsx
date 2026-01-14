import React, { useState } from 'react';
import { Play, Pause, Film, Image as ImageIcon, Settings2, X, ChevronDown } from 'lucide-react';
import { Button } from './Button';
import { VideoSettings, ExportStatus } from '../types';

interface ControlsProps {
  isPlaying: boolean;
  onTogglePlay: () => void;
  settings: VideoSettings;
  onSettingsChange: (newSettings: VideoSettings) => void;
  onExportVideo: () => void;
  onExportGif: () => void;
  exportStatus: ExportStatus;
  frameCount: number;
}

export const Controls: React.FC<ControlsProps> = ({
  isPlaying,
  onTogglePlay,
  settings,
  onSettingsChange,
  onExportVideo,
  onExportGif,
  exportStatus,
  frameCount,
}) => {
  const isProcessing = exportStatus === ExportStatus.PROCESSING;
  const [showSettings, setShowSettings] = useState(false);

  const handleFpsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onSettingsChange({ ...settings, fps: Number(e.target.value) });
  };

  const handleResolutionChange = (width: number, height: number) => {
    onSettingsChange({ ...settings, width, height });
  };

  if (frameCount === 0) return null;

  return (
    <div className="flex flex-col items-center gap-4">
      {/* Expanded Settings Panel (Pop-up) */}
      {showSettings && (
        <div className="mb-2 p-6 bg-black/80 backdrop-blur-xl border border-zinc-800 rounded-3xl w-[320px] shadow-2xl animate-in slide-in-from-bottom-5 fade-in duration-200">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-sm font-semibold text-white">Output Settings</h3>
            <button onClick={() => setShowSettings(false)} className="text-zinc-500 hover:text-white">
              <X className="w-4 h-4" />
            </button>
          </div>
          
          <div className="space-y-6">
            <div className="space-y-3">
              <div className="flex justify-between text-xs text-zinc-400">
                <span>Speed</span>
                <span className="text-white font-mono">{settings.fps} FPS</span>
              </div>
              <input
                type="range"
                min="1"
                max="30"
                step="1"
                value={settings.fps}
                onChange={handleFpsChange}
                className="w-full h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-white hover:accent-zinc-200"
              />
            </div>

            <div className="space-y-3">
              <span className="text-xs text-zinc-400">Aspect Ratio</span>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { label: '1:1 Square', w: 1080, h: 1080 },
                  { label: '16:9 Landscape', w: 1920, h: 1080 },
                  { label: '9:16 Portrait', w: 1080, h: 1920 },
                  { label: '4:3 Standard', w: 1440, h: 1080 },
                ].map((res) => (
                  <button
                    key={res.label}
                    onClick={() => handleResolutionChange(res.w, res.h)}
                    className={`text-xs py-2 px-3 rounded-xl border transition-all ${
                      settings.width === res.w && settings.height === res.h
                        ? 'bg-white text-black border-white'
                        : 'bg-zinc-900 text-zinc-400 border-zinc-800 hover:border-zinc-700 hover:text-zinc-200'
                    }`}
                  >
                    {res.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main Floating Dock */}
      <div className="h-16 px-4 bg-zinc-900/90 backdrop-blur-md border border-zinc-800/50 rounded-full shadow-[0_8px_32px_rgba(0,0,0,0.4)] flex items-center gap-2">
        {/* Play/Pause */}
        <Button
          variant="primary"
          size="icon"
          onClick={onTogglePlay}
          className="rounded-full w-10 h-10 shrink-0"
        >
          {isPlaying ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current ml-0.5" />}
        </Button>

        <div className="w-px h-6 bg-zinc-800 mx-2" />

        {/* Settings Toggle */}
        <Button 
          variant={showSettings ? "secondary" : "ghost"} 
          size="icon"
          onClick={() => setShowSettings(!showSettings)}
          className={`rounded-full w-10 h-10 ${showSettings ? 'bg-zinc-700 text-white' : ''}`}
        >
          <Settings2 className="w-4 h-4" />
        </Button>

        <div className="w-px h-6 bg-zinc-800 mx-2" />

        {/* Export Options */}
        <div className="flex gap-2">
          <Button 
            variant="secondary" 
            size="sm"
            onClick={onExportVideo} 
            disabled={isProcessing}
            className="rounded-full px-4 h-10"
          >
            {isProcessing ? 'Saving...' : <><Film className="w-4 h-4 mr-2" /> Video</>}
          </Button>
          <Button 
            variant="ghost" 
            size="icon"
            onClick={onExportGif} 
            disabled={isProcessing}
            className="rounded-full w-10 h-10"
            title="Save as GIF"
          >
             <ImageIcon className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
};
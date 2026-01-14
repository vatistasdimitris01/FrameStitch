import React, { useRef, useEffect } from 'react';
import { ImageFrame, VideoSettings } from '../types';
import { drawFrameToCanvas, loadImage } from '../utils/exportUtils';
import { Plus } from 'lucide-react';

interface PreviewPlayerProps {
  frames: ImageFrame[];
  settings: VideoSettings;
  isPlaying: boolean;
  currentIndex: number;
  onAddImages: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export const PreviewPlayer: React.FC<PreviewPlayerProps> = ({
  frames,
  settings,
  isPlaying,
  currentIndex,
  onAddImages,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Initial draw and update on index change
  useEffect(() => {
    const render = async () => {
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (!canvas || !ctx || frames.length === 0) {
        if (ctx && settings) {
           // Clear if no frames
           ctx.fillStyle = settings.backgroundColor;
           ctx.fillRect(0, 0, canvas.width, canvas.height);
        }
        return;
      }

      const frame = frames[currentIndex];
      if (!frame) return;

      try {
        const img = await loadImage(frame.url);
        drawFrameToCanvas(ctx, img, canvas.width, canvas.height, settings.backgroundColor);
      } catch (e) {
        console.error("Failed to load image for preview", e);
      }
    };

    render();
  }, [currentIndex, frames, settings.width, settings.height, settings.backgroundColor]);

  if (frames.length === 0) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center">
        <label className="group relative flex flex-col items-center justify-center cursor-pointer transition-transform hover:scale-105 active:scale-95">
          <div className="w-20 h-20 rounded-3xl bg-zinc-900 border border-zinc-800 flex items-center justify-center shadow-2xl group-hover:border-zinc-700 transition-colors">
            <Plus className="w-8 h-8 text-zinc-500 group-hover:text-white transition-colors" />
          </div>
          <span className="mt-4 text-sm font-medium text-zinc-500 group-hover:text-zinc-300 transition-colors">Upload Images</span>
          <input 
            type="file" 
            multiple 
            accept="image/*" 
            className="hidden" 
            onChange={onAddImages}
           />
        </label>
      </div>
    );
  }

  return (
    <div className="w-full h-full flex items-center justify-center">
      <canvas
        ref={canvasRef}
        width={settings.width}
        height={settings.height}
        className="max-w-full max-h-full object-contain shadow-2xl rounded-sm"
        style={{ 
          aspectRatio: `${settings.width}/${settings.height}`,
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)'
        }}
      />
    </div>
  );
};
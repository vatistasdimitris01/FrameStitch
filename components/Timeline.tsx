import React from 'react';
import { ImageFrame } from '../types';
import { X, Plus, GripVertical } from 'lucide-react';

interface TimelineProps {
  frames: ImageFrame[];
  currentIndex: number;
  onReorder: (newFrames: ImageFrame[]) => void;
  onRemove: (id: string) => void;
  onSelect: (index: number) => void;
  onAddImages: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export const Timeline: React.FC<TimelineProps> = ({
  frames,
  currentIndex,
  onReorder,
  onRemove,
  onSelect,
  onAddImages,
}) => {
  
  const moveFrame = (fromIndex: number, direction: 'up' | 'down') => {
    const toIndex = direction === 'up' ? fromIndex - 1 : fromIndex + 1;
    if (toIndex < 0 || toIndex >= frames.length) return;
    
    const newFrames = [...frames];
    const [moved] = newFrames.splice(fromIndex, 1);
    newFrames.splice(toIndex, 0, moved);
    onReorder(newFrames);
  };

  return (
    <div className="h-full w-[280px] flex flex-col bg-black border-r border-zinc-900 z-30">
      {/* Branding Area */}
      <div className="p-6 pb-2">
        <h1 className="text-xl font-bold tracking-tight text-white mb-1">FrameStitch</h1>
        <p className="text-xs text-zinc-500 font-medium">Create without limits</p>
      </div>

      <div className="p-4 border-b border-zinc-900/50 sticky top-0 z-10 bg-black/95 backdrop-blur-sm">
        <label className="flex items-center justify-center w-full gap-2 p-3 rounded-xl border border-dashed border-zinc-700 text-zinc-400 hover:text-white hover:border-zinc-500 hover:bg-zinc-900 transition-all cursor-pointer group">
           <Plus className="w-4 h-4 group-hover:scale-110 transition-transform" />
           <span className="text-sm font-medium">Add Frames</span>
           <input 
            type="file" 
            multiple 
            accept="image/*" 
            className="hidden" 
            onChange={onAddImages}
            onClick={(e) => (e.currentTarget.value = '')}
           />
        </label>
      </div>
      
      <div className="flex-1 overflow-y-auto p-3 space-y-1 custom-scrollbar">
        {frames.length === 0 && (
          <div className="mt-20 px-4 text-center">
            <div className="w-12 h-12 bg-zinc-900 rounded-full flex items-center justify-center mx-auto mb-3">
               <span className="text-lg">✨</span>
            </div>
            <p className="text-sm text-zinc-500">Your timeline is empty.</p>
          </div>
        )}
        
        {frames.map((frame, index) => (
          <div
            key={frame.id}
            className={`
              group relative flex items-center gap-3 p-2 rounded-xl border transition-all cursor-pointer
              ${index === currentIndex 
                ? 'bg-zinc-900 border-zinc-800 shadow-sm' 
                : 'bg-transparent border-transparent hover:bg-zinc-900/50'}
            `}
            onClick={() => onSelect(index)}
          >
            {/* Hover Controls */}
            <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity bg-zinc-900/80 backdrop-blur-sm rounded-lg p-1 z-10">
               <button
                  onClick={(e) => { e.stopPropagation(); moveFrame(index, 'up'); }}
                  disabled={index === 0}
                  className="p-1 hover:text-white text-zinc-500 disabled:opacity-30"
               >
                 <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M18 15l-6-6-6 6"/></svg>
               </button>
               <button
                  onClick={(e) => { e.stopPropagation(); moveFrame(index, 'down'); }}
                  disabled={index === frames.length - 1}
                  className="p-1 hover:text-white text-zinc-500 disabled:opacity-30"
               >
                 <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M6 9l6 6 6-6"/></svg>
               </button>
               <div className="w-px h-3 bg-zinc-700 mx-0.5"></div>
               <button
                onClick={(e) => {
                  e.stopPropagation();
                  onRemove(frame.id);
                }}
                className="p-1 hover:text-red-400 text-zinc-500 transition-colors"
              >
                <X className="w-3 h-3" />
              </button>
            </div>

            <span className={`text-[10px] font-mono w-4 text-center shrink-0 ${index === currentIndex ? 'text-zinc-500' : 'text-zinc-700'}`}>
              {String(index + 1).padStart(2, '0')}
            </span>
            
            <div className={`w-10 h-10 rounded-lg overflow-hidden shrink-0 border ${index === currentIndex ? 'border-zinc-700' : 'border-zinc-800'}`}>
              <img src={frame.url} alt="" className="w-full h-full object-cover" />
            </div>
            
            <div className="flex-1 min-w-0 pr-16">
              <p className={`text-xs font-medium truncate ${index === currentIndex ? 'text-white' : 'text-zinc-400 group-hover:text-zinc-300'}`}>
                {frame.name}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
import React, { useState, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { ImageFrame, VideoSettings, ExportStatus } from './types';
import { generateVideo, generateGif } from './utils/exportUtils';
import { Timeline } from './components/Timeline';
import { PreviewPlayer } from './components/PreviewPlayer';
import { Controls } from './components/Controls';
import { Loader2 } from 'lucide-react';

const App: React.FC = () => {
  const [frames, setFrames] = useState<ImageFrame[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [exportStatus, setExportStatus] = useState<ExportStatus>(ExportStatus.IDLE);
  const [settings, setSettings] = useState<VideoSettings>({
    fps: 8,
    width: 1080,
    height: 1080,
    backgroundColor: '#000000',
    quality: 0.9,
  });

  // Cleanup object URLs on unmount
  useEffect(() => {
    return () => {
      frames.forEach(frame => URL.revokeObjectURL(frame.url));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Only on unmount

  // Playback Loop
  useEffect(() => {
    let interval: number;

    if (isPlaying && frames.length > 1) {
      interval = window.setInterval(() => {
        setCurrentIndex((prev) => (prev + 1) % frames.length);
      }, 1000 / settings.fps);
    } else {
      setIsPlaying(false);
    }

    return () => clearInterval(interval);
  }, [isPlaying, frames.length, settings.fps]);

  const handleAddImages = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newFrames: ImageFrame[] = Array.from(e.target.files).map((file: File) => ({
        id: uuidv4(),
        url: URL.createObjectURL(file),
        file,
        name: file.name
      }));
      setFrames(prev => [...prev, ...newFrames]);
      if (frames.length === 0) setCurrentIndex(0);
    }
  };

  const handleRemoveFrame = (id: string) => {
    const frameToRemove = frames.find(f => f.id === id);
    if (frameToRemove) URL.revokeObjectURL(frameToRemove.url);
    
    const newFrames = frames.filter(f => f.id !== id);
    setFrames(newFrames);
    if (currentIndex >= newFrames.length) {
      setCurrentIndex(Math.max(0, newFrames.length - 1));
    }
  };

  const handleReorder = (newFrames: ImageFrame[]) => {
    setFrames(newFrames);
  };

  const handleExport = async (type: 'video' | 'gif') => {
    if (frames.length === 0) return;
    
    setExportStatus(ExportStatus.PROCESSING);
    setIsPlaying(false);

    try {
      if (type === 'video') {
        const blob = await generateVideo(frames, settings, (p) => console.log('Progress', p));
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `framestitch_${Date.now()}.webm`;
        a.click();
        URL.revokeObjectURL(url);
      } else {
        const dataUrl = await generateGif(frames, settings, (p) => console.log('Progress', p));
        const a = document.createElement('a');
        a.href = dataUrl;
        a.download = `framestitch_${Date.now()}.gif`;
        a.click();
      }
      setExportStatus(ExportStatus.COMPLETED);
    } catch (error) {
      console.error(error);
      setExportStatus(ExportStatus.ERROR);
      alert('Export failed. See console for details.');
    } finally {
      setTimeout(() => setExportStatus(ExportStatus.IDLE), 2000);
    }
  };

  return (
    <div className="flex h-screen w-screen bg-black text-zinc-200 overflow-hidden font-sans selection:bg-white/20">
      
      {/* Sidebar - Timeline */}
      <div className="hidden md:block h-full shrink-0 z-30">
        <Timeline
          frames={frames}
          currentIndex={currentIndex}
          onReorder={handleReorder}
          onRemove={handleRemoveFrame}
          onSelect={setCurrentIndex}
          onAddImages={handleAddImages}
        />
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 relative">
        
        {/* Mobile Header */}
        <div className="md:hidden h-14 border-b border-zinc-900 flex items-center px-4 bg-black justify-between shrink-0">
           <span className="font-bold text-lg text-white">FrameStitch</span>
           <label className="text-xs font-medium text-white px-3 py-1.5 rounded-full bg-zinc-900 border border-zinc-800 cursor-pointer">
              Add
              <input type="file" multiple accept="image/*" className="hidden" onChange={handleAddImages} />
           </label>
        </div>

        {/* Workspace */}
        <div className="flex-1 relative bg-zinc-950/50 flex items-center justify-center">
          
          {/* Dot pattern background */}
          <div className="absolute inset-0 opacity-[0.15] pointer-events-none" 
               style={{ backgroundImage: 'radial-gradient(#3f3f46 1px, transparent 1px)', backgroundSize: '24px 24px' }}>
          </div>

          {/* Preview Container - Constrained size */}
          <div className="relative z-10 w-full max-w-[400px] h-[400px] flex items-center justify-center">
             <div className="w-full h-full bg-black/40 border border-zinc-800/50 rounded-2xl overflow-hidden backdrop-blur-sm shadow-2xl ring-1 ring-white/5 p-4 flex items-center justify-center">
                <PreviewPlayer
                    frames={frames}
                    settings={settings}
                    isPlaying={isPlaying}
                    currentIndex={currentIndex}
                    onAddImages={handleAddImages}
                />
             </div>
          </div>
        </div>

        {/* Export Overlay */}
        {exportStatus === ExportStatus.PROCESSING && (
           <div className="absolute inset-0 z-[100] bg-black/80 backdrop-blur-md flex items-center justify-center flex-col gap-6 animate-in fade-in duration-300">
              <div className="relative">
                <div className="w-16 h-16 rounded-full border-4 border-zinc-800"></div>
                <div className="absolute inset-0 w-16 h-16 rounded-full border-4 border-t-white border-r-transparent border-b-transparent border-l-transparent animate-spin"></div>
              </div>
              <div className="text-center space-y-2">
                <p className="text-2xl font-semibold text-white tracking-tight">Exporting...</p>
                <p className="text-sm text-zinc-500">Stitching your frames together</p>
              </div>
           </div>
        )}
      </div>

      {/* Fixed Controls Overlay */}
      <div className="fixed bottom-12 left-1/2 -translate-x-1/2 z-[1000] pointer-events-none">
         <div className="pointer-events-auto">
            <Controls
              isPlaying={isPlaying}
              onTogglePlay={() => setIsPlaying(!isPlaying)}
              settings={settings}
              onSettingsChange={setSettings}
              onExportVideo={() => handleExport('video')}
              onExportGif={() => handleExport('gif')}
              exportStatus={exportStatus}
              frameCount={frames.length}
            />
         </div>
      </div>
      
    </div>
  );
};

export default App;
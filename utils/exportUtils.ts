import { ImageFrame, VideoSettings } from '../types';

export const drawFrameToCanvas = (
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  width: number,
  height: number,
  bgColor: string
) => {
  // Clear and Fill Background
  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, width, height);

  // Calculate scaling to contain image
  const scale = Math.min(width / img.width, height / img.height);
  const x = (width / 2) - (img.width / 2) * scale;
  const y = (height / 2) - (img.height / 2) * scale;

  ctx.drawImage(img, x, y, img.width * scale, img.height * scale);
};

export const loadImage = (url: string): Promise<HTMLImageElement> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = url;
  });
};

export const generateVideo = async (
  frames: ImageFrame[],
  settings: VideoSettings,
  onProgress: (progress: number) => void
): Promise<Blob> => {
  const canvas = document.createElement('canvas');
  canvas.width = settings.width;
  canvas.height = settings.height;
  const ctx = canvas.getContext('2d');

  if (!ctx) throw new Error('Could not get canvas context');

  // Prepare MediaRecorder
  const stream = canvas.captureStream(settings.fps);
  const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
    ? 'video/webm;codecs=vp9'
    : 'video/webm';
  
  const recorder = new MediaRecorder(stream, {
    mimeType,
    videoBitsPerSecond: 5000000 // 5 Mbps
  });

  const chunks: Blob[] = [];
  recorder.ondataavailable = (e) => {
    if (e.data.size > 0) chunks.push(e.data);
  };

  const completedPromise = new Promise<Blob>((resolve) => {
    recorder.onstop = () => {
      resolve(new Blob(chunks, { type: mimeType }));
    };
  });

  recorder.start();

  // Load all images first to avoid loading lag during recording
  const loadedImages = await Promise.all(frames.map(f => loadImage(f.url)));
  const frameDurationMs = 1000 / settings.fps;

  for (let i = 0; i < loadedImages.length; i++) {
    drawFrameToCanvas(ctx, loadedImages[i], settings.width, settings.height, settings.backgroundColor);
    
    // We need to wait for the frame to be captured
    // In a real-time stream, we just wait. For captureStream, it captures when the frame updates
    // or based on the FPS set in captureStream.
    // However, to ensure each image is shown for the correct duration:
    
    // We just wait for the duration of one frame relative to our desired FPS
    // Actually, captureStream(fps) automatically samples. We just need to update the canvas at the right times.
    
    // Better approach for perfect sync:
    // We can't easily control captureStream timing precisely without the track constraints.
    // Instead, we will perform a discrete drawing loop.
    
    await new Promise(r => setTimeout(r, frameDurationMs));
    onProgress((i + 1) / loadedImages.length);
  }

  recorder.stop();
  return completedPromise;
};

export const generateGif = async (
  frames: ImageFrame[],
  settings: VideoSettings,
  onProgress: (progress: number) => void
): Promise<string> => {
  // Use gifshot from window
  if (!window.gifshot) {
    throw new Error('GIF library not loaded');
  }

  // Pre-resize images to canvas to ensure consistent sizing before passing to gifshot
  // This helps gifshot avoid distortion
  const resizedImages = await Promise.all(frames.map(async (frame) => {
    const canvas = document.createElement('canvas');
    canvas.width = settings.width;
    canvas.height = settings.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return frame.url;
    
    const img = await loadImage(frame.url);
    drawFrameToCanvas(ctx, img, settings.width, settings.height, settings.backgroundColor);
    return canvas.toDataURL('image/jpeg', 0.8);
  }));

  return new Promise((resolve, reject) => {
    window.gifshot.createGIF({
      images: resizedImages,
      gifWidth: settings.width,
      gifHeight: settings.height,
      interval: 1 / settings.fps, // Seconds per frame
      numWorkers: 2,
    }, (obj) => {
      if (!obj.error) {
        onProgress(1);
        resolve(obj.image);
      } else {
        reject(obj.errorMsg);
      }
    });
  });
};
export interface ImageFrame {
  id: string;
  url: string;
  file: File;
  name: string;
}

export interface VideoSettings {
  fps: number;
  width: number;
  height: number;
  backgroundColor: string;
  quality: number; // 0-1
}

export enum ExportStatus {
  IDLE = 'IDLE',
  PROCESSING = 'PROCESSING',
  COMPLETED = 'COMPLETED',
  ERROR = 'ERROR'
}

// Declaration for the global gifshot library loaded via CDN
declare global {
  interface Window {
    gifshot: {
      createGIF: (
        options: {
          images?: string[];
          gifWidth?: number;
          gifHeight?: number;
          interval?: number; // seconds
          numFrames?: number;
          frameDuration?: number; // tens of ms
          fontWeight?: string;
          fontSize?: string;
          fontFamily?: string;
          fontColor?: string;
          textAlign?: string;
          textBaseline?: string;
          sampleInterval?: number;
          numWorkers?: number;
        },
        callback: (obj: {
          error: boolean;
          errorCode: string;
          errorMsg: string;
          image: string; // Base64 image
        }) => void
      ) => void;
    };
  }
}
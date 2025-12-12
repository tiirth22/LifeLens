import React, { useRef, useState, useEffect } from 'react';
import { Camera, Upload, X, RefreshCw, Smartphone } from 'lucide-react';

interface CameraCaptureProps {
  onCapture: (base64: string, mimeType: string) => void;
}

export const CameraCapture: React.FC<CameraCaptureProps> = ({ onCapture }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    // Check if mobile to hint at environment camera
    const userAgent = typeof navigator === 'undefined' ? '' : navigator.userAgent;
    setIsMobile(/Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(userAgent));
    
    return () => {
      stopCamera();
    };
  }, []);

  const startCamera = async () => {
    try {
      setError(null);
      const constraints = {
        video: {
          facingMode: 'environment', // Prefer rear camera
          width: { ideal: 1920 },
          height: { ideal: 1080 }
        }
      };
      
      const mediaStream = await navigator.mediaDevices.getUserMedia(constraints);
      setStream(mediaStream);
      setCameraActive(true);
      
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (err) {
      console.error("Camera access error:", err);
      setError("Unable to access camera. Please allow permissions or use file upload.");
      setCameraActive(false);
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
      setCameraActive(false);
    }
  };

  const handleCapture = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        // High quality jpeg
        const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
        const base64 = dataUrl.split(',')[1];
        stopCamera();
        onCapture(base64, 'image/jpeg');
      }
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        const base64 = result.split(',')[1];
        const mimeType = result.split(';')[0].split(':')[1];
        onCapture(base64, mimeType);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] w-full max-w-md mx-auto p-4">
      {cameraActive ? (
        <div className="relative w-full rounded-2xl overflow-hidden bg-black shadow-2xl border border-slate-700 aspect-[3/4]">
          <video 
            ref={videoRef} 
            autoPlay 
            playsInline 
            className="w-full h-full object-cover"
          />
          
          <div className="absolute bottom-6 left-0 right-0 flex justify-center items-center gap-8">
            <button 
              onClick={() => { stopCamera(); }}
              className="bg-slate-800/80 backdrop-blur text-white p-3 rounded-full hover:bg-slate-700 transition"
            >
              <X className="w-6 h-6" />
            </button>
            <button 
              onClick={handleCapture}
              className="w-20 h-20 rounded-full border-4 border-white flex items-center justify-center bg-transparent active:bg-white/20 transition-all"
            >
              <div className="w-16 h-16 bg-white rounded-full"></div>
            </button>
            <div className="w-12"></div> {/* Spacer for balance */}
          </div>
          <canvas ref={canvasRef} className="hidden" />
        </div>
      ) : (
        <div className="w-full space-y-6">
          <div className="text-center space-y-2 mb-8">
            <div className="w-16 h-16 bg-blue-500/10 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-blue-500/20">
              <Camera className="w-8 h-8 text-blue-400" />
            </div>
            <h2 className="text-2xl font-bold text-white">Capture Scene</h2>
            <p className="text-slate-400">Take a photo of the area you need analyzed for feedback.</p>
          </div>

          {error && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-200 p-3 rounded-lg text-sm text-center mb-4">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4">
            <button 
              onClick={startCamera}
              className="flex items-center justify-center gap-3 w-full p-4 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-semibold transition-all shadow-lg shadow-blue-900/20"
            >
              <Camera className="w-5 h-5" />
              Use Camera
            </button>
            
            <div className="relative">
              <input 
                ref={fileInputRef}
                type="file" 
                accept="image/*" 
                className="hidden" 
                onChange={handleFileUpload}
              />
              <button 
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center justify-center gap-3 w-full p-4 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl font-semibold transition-all"
              >
                <Upload className="w-5 h-5" />
                Upload Image
              </button>
            </div>
          </div>
          
          <div className="flex items-center justify-center gap-2 text-slate-500 text-xs mt-8">
             <Smartphone className="w-4 h-4" />
             <span>Works best on mobile devices</span>
          </div>
        </div>
      )}
    </div>
  );
};

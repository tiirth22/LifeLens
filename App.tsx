import React, { useState } from 'react';
import { CameraCapture } from './components/CameraCapture';
import { AnalysisResult } from './components/AnalysisResult';
import { analyzeScene } from './services/geminiService';
import { VisionRefinementResponse } from './types';
import { Sparkles, ScanEye, Camera, AlertCircle } from 'lucide-react';

enum AppState {
  IDLE,
  ANALYZING,
  RESULT,
  ERROR
}

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.IDLE);
  const [analysisData, setAnalysisData] = useState<VisionRefinementResponse | null>(null);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string>('');

  const handleCapture = async (base64: string, mimeType: string) => {
    setCapturedImage(`data:${mimeType};base64,${base64}`);
    setAppState(AppState.ANALYZING);
    try {
      const result = await analyzeScene(base64, mimeType);
      setAnalysisData(result);
      setAppState(AppState.RESULT);
    } catch (error) {
      console.error(error);
      setErrorMessage("Failed to analyze the scene. Please try again.");
      setAppState(AppState.ERROR);
    }
  };

  const handleRetake = () => {
    setAppState(AppState.IDLE);
    setAnalysisData(null);
    setCapturedImage(null);
    setErrorMessage('');
  };

  return (
    <div className="min-h-screen bg-[#0f172a] text-slate-100 flex flex-col">
      {/* Navbar */}
      <nav className="border-b border-slate-800 bg-slate-900/50 backdrop-blur sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center shadow-lg shadow-blue-500/20">
              <ScanEye className="text-white w-5 h-5" />
            </div>
            <span className="font-bold text-lg tracking-tight">LifeLens <span className="text-blue-400 font-light">Refiner</span></span>
          </div>
          {appState === AppState.RESULT && (
             <button onClick={handleRetake} className="text-sm font-medium text-slate-400 hover:text-white transition">
               New Scan
             </button>
          )}
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-grow flex flex-col items-center justify-start pt-6 px-4 pb-12 w-full">
        
        {appState === AppState.IDLE && (
          <CameraCapture onCapture={handleCapture} />
        )}

        {appState === AppState.ANALYZING && (
          <div className="flex flex-col items-center justify-center mt-20 space-y-8 animate-in fade-in duration-500">
            <div className="relative">
              <div className="absolute inset-0 bg-blue-500 blur-2xl opacity-20 rounded-full"></div>
              {capturedImage && (
                <div className="w-48 h-48 rounded-2xl overflow-hidden border-2 border-blue-500/50 shadow-2xl relative">
                  <img src={capturedImage} alt="Analyzing" className="w-full h-full object-cover opacity-50" />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900 to-transparent"></div>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-full h-1 bg-blue-500/50 absolute top-0 animate-[scan_2s_ease-in-out_infinite]"></div>
                  </div>
                </div>
              )}
            </div>
            <div className="text-center space-y-2">
              <h3 className="text-xl font-semibold text-white flex items-center justify-center gap-2">
                <Sparkles className="w-5 h-5 text-blue-400 animate-pulse" />
                Analyzing Scene...
              </h3>
              <p className="text-slate-400 text-sm max-w-xs mx-auto">
                Identifying angles, lighting, and missing details for optimal refinement.
              </p>
            </div>
            
            {/* Fake progress indicators */}
            <div className="space-y-3 w-64">
              <div className="flex items-center gap-3 text-xs text-slate-500">
                <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
                Checking brightness...
              </div>
               <div className="flex items-center gap-3 text-xs text-slate-500 animate-[pulse_1s_ease-in-out_0.5s_infinite]">
                <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                Verifying structural visibility...
              </div>
               <div className="flex items-center gap-3 text-xs text-slate-500 animate-[pulse_1s_ease-in-out_1s_infinite]">
                <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                Generating guidance instructions...
              </div>
            </div>
          </div>
        )}

        {appState === AppState.RESULT && analysisData && (
          <AnalysisResult data={analysisData} onRetake={handleRetake} />
        )}

        {appState === AppState.ERROR && (
          <div className="mt-20 text-center space-y-6 max-w-md">
            <div className="w-20 h-20 bg-red-500/10 rounded-full flex items-center justify-center mx-auto border border-red-500/20">
              <AlertCircle className="w-10 h-10 text-red-400" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-white mb-2">Analysis Failed</h3>
              <p className="text-slate-400">{errorMessage}</p>
            </div>
            <button 
              onClick={handleRetake}
              className="bg-slate-800 hover:bg-slate-700 text-white px-6 py-3 rounded-xl font-medium transition-all"
            >
              Try Again
            </button>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="py-6 text-center text-slate-600 text-xs border-t border-slate-800/50">
        <p>LifeLens VisionRefiner &copy; {new Date().getFullYear()}</p>
        <p className="mt-1">Powered by Gemini 2.5 Flash</p>
      </footer>

      {/* Tailwind Custom Animations */}
      <style>{`
        @keyframes scan {
          0% { top: 0%; opacity: 0; }
          10% { opacity: 1; }
          90% { opacity: 1; }
          100% { top: 100%; opacity: 0; }
        }
      `}</style>
    </div>
  );
};

export default App;

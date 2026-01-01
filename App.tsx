
import React, { useState, useCallback } from 'react';
import { GeminiService } from './services/geminiService';
import { GuideViewer } from './components/GuideViewer';
import { AppStatus, Guide } from './types';

const App: React.FC = () => {
  const [status, setStatus] = useState<AppStatus>(AppStatus.IDLE);
  const [guide, setGuide] = useState<Guide | null>(null);
  const [error, setError] = useState('');
  const [videoFile, setVideoFile] = useState<File | null>(null);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!videoFile) return;

    setStatus(AppStatus.PROCESSING);
    setError('');

    try {
      const service = new GeminiService();
      let base64: string | undefined;

      if (videoFile) {
        base64 = await new Promise<string>((resolve) => {
          const reader = new FileReader();
          reader.onloadend = () => {
            const result = reader.result as string;
            resolve(result.split(',')[1]);
          };
          reader.readAsDataURL(videoFile);
        });
      }

      const result = await service.generateGuide(base64);
      setGuide(result);
      setStatus(AppStatus.SUCCESS);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "An unexpected error occurred.");
      setStatus(AppStatus.ERROR);
    }
  };

  const reset = () => {
    setStatus(AppStatus.IDLE);
    setGuide(null);
    setError('');
    setVideoFile(null);
  };

  return (
    <div className="min-h-screen font-sans selection:bg-blue-500/30">
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-900/80 backdrop-blur-md sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center font-bold text-xl">P</div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-emerald-400">
              Python Guide Builder
            </h1>
          </div>
          {status !== AppStatus.IDLE && (
            <button 
              onClick={reset}
              className="text-sm text-slate-400 hover:text-white transition-colors"
            >
              Start New Analysis
            </button>
          )}
        </div>
      </header>

      <main>
        {status === AppStatus.IDLE && (
          <div className="max-w-2xl mx-auto pt-20 px-4 text-center">
            <h2 className="text-4xl font-extrabold mb-6">
              Turn Python Video Tutorials into <span className="text-blue-500">Live Guides</span>
            </h2>
            <p className="text-slate-400 text-lg mb-10 leading-relaxed">
              Upload your tutorial video. Our AI instructor will track every code execution, 
              snapshot the script evolution, and add expert commentary.
            </p>

            <form onSubmit={handleGenerate} className="space-y-6 bg-slate-800 p-8 rounded-2xl border border-slate-700 shadow-2xl">
              <div className="text-left">
                <label className="block text-sm font-medium text-slate-400 mb-2">Upload Video File</label>
                <div className="relative border-2 border-dashed border-slate-700 rounded-lg p-6 hover:border-blue-500 transition-colors bg-slate-900/50">
                  <input
                    type="file"
                    accept="video/*"
                    onChange={(e) => setVideoFile(e.target.files?.[0] || null)}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                  <div className="text-center">
                    <svg xmlns="http://www.w3.org/2000/svg" className="mx-auto h-10 w-10 text-slate-500 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                    </svg>
                    <p className="text-sm text-slate-300">
                      {videoFile ? videoFile.name : "Click or drag to upload video"}
                    </p>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={!videoFile}
                className="w-full py-4 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-700 disabled:cursor-not-allowed rounded-lg font-bold text-lg transition-all shadow-lg hover:shadow-blue-500/20"
              >
                Generate Guide
              </button>
            </form>
          </div>
        )}

        {status === AppStatus.PROCESSING && (
          <div className="max-w-2xl mx-auto pt-40 px-4 text-center">
            <div className="mb-8 relative inline-block">
              <div className="w-20 h-20 border-4 border-blue-500/30 border-t-blue-500 rounded-full animate-spin"></div>
              <div className="absolute inset-0 flex items-center justify-center font-bold text-blue-500">AI</div>
            </div>
            <h2 className="text-2xl font-bold mb-4">Analyzing Video...</h2>
            <div className="space-y-3 max-w-sm mx-auto">
              <p className="text-slate-400 text-sm animate-pulse">Detecting execution moments...</p>
              <p className="text-slate-400 text-sm animate-pulse delay-75">Extracting source code snapshots...</p>
              <p className="text-slate-400 text-sm animate-pulse delay-150">Synthesizing expert commentary...</p>
            </div>
          </div>
        )}

        {status === AppStatus.ERROR && (
          <div className="max-w-2xl mx-auto pt-40 px-4 text-center">
            <div className="bg-red-500/10 border border-red-500/50 p-6 rounded-xl">
              <div className="w-12 h-12 bg-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-red-400 mb-2">Generation Failed</h3>
              <p className="text-slate-400 mb-6">{error}</p>
              <button
                onClick={reset}
                className="px-6 py-2 bg-slate-800 hover:bg-slate-700 rounded-lg transition-all"
              >
                Try Again
              </button>
            </div>
          </div>
        )}

        {status === AppStatus.SUCCESS && guide && (
          <GuideViewer guide={guide} />
        )}
      </main>

      {/* Footer */}
      <footer className="mt-20 border-t border-slate-800 py-10">
        <div className="max-w-6xl mx-auto px-4 text-center">
          <p className="text-slate-500 text-sm">
            Powered by Gemini 3 Flash • Built for Python Instructors
          </p>
        </div>
      </footer>
    </div>
  );
};

export default App;

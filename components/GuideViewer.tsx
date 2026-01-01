
import React, { useState } from 'react';
import { Guide, CodeSnippet } from '../types';

interface GuideViewerProps {
  guide: Guide;
}

export const GuideViewer: React.FC<GuideViewerProps> = ({ guide }) => {
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const copyToClipboard = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      <div className="mb-8 border-b border-slate-700 pb-4">
        <h1 className="text-3xl font-bold text-blue-400 mb-2">{guide.title}</h1>
      </div>

      <div className="space-y-12">
        {guide.snippets.map((snippet, index) => (
          <div key={index} className="relative group">
            <div className="flex items-center gap-4 mb-3">
              <span className="bg-blue-600 text-white px-3 py-1 rounded-full text-xs font-mono">
                {snippet.timestamp}
              </span>
              <h3 className="text-lg font-semibold text-slate-200">Execution Point #{index + 1}</h3>
            </div>
            
            <div className="bg-slate-800 rounded-lg overflow-hidden border border-slate-700 shadow-xl">
              <div className="flex justify-between items-center bg-slate-700/50 px-4 py-2 text-xs text-slate-400 font-mono">
                <span>python_script_v{index + 1}.py</span>
                <button
                  onClick={() => copyToClipboard(snippet.code, index)}
                  className="hover:text-white transition-colors flex items-center gap-1"
                >
                  {copiedIndex === index ? (
                    <span className="text-green-400">Copied!</span>
                  ) : (
                    <>
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
                      </svg>
                      Copy Code
                    </>
                  )}
                </button>
              </div>
              <div className="p-4">
                <p className="text-slate-400 italic text-sm mb-4 bg-slate-900/50 p-3 rounded border-l-4 border-blue-500">
                  {snippet.explanation}
                </p>
                <pre className="font-mono text-sm leading-relaxed text-emerald-300 overflow-x-auto p-2">
                  <code>{snippet.code}</code>
                </pre>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

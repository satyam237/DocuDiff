import React from 'react';
import { Loader2, Zap } from 'lucide-react';

interface ProcessingStateProps {
  progress: number;
  label: string;
}

export const ProcessingState: React.FC<ProcessingStateProps> = ({ progress, label }) => {
  return (
    <div className="flex flex-col items-center justify-center py-16 animate-fade-in w-full max-w-2xl mx-auto">
      <div className="relative mb-10">
        <div className="absolute inset-0 bg-green-200 rounded-full blur-2xl opacity-40 animate-pulse"></div>
        <div className="relative bg-white p-6 rounded-full shadow-2xl border border-green-50">
          <Loader2 className="w-12 h-12 text-green-600 animate-spin" />
        </div>
      </div>

      <div className="text-center space-y-4 w-full">
        <h3 className="text-2xl font-bold text-slate-800 tracking-tight">
          Processing Documents
        </h3>
        
        <p className="text-slate-500 font-medium">
          {label}
        </p>

        {/* Progress Bar Container */}
        <div className="relative w-full h-4 bg-slate-100 rounded-full overflow-hidden border border-slate-200 shadow-inner mt-8">
          <div 
            className="absolute top-0 left-0 h-full bg-gradient-to-r from-green-500 via-emerald-500 to-teal-500 transition-all duration-700 ease-out flex items-center justify-end px-2"
            style={{ width: `${progress}%` }}
          >
            <div className="absolute inset-0 bg-white/20 animate-shimmer"></div>
            {progress > 5 && (
              <Zap className="w-2.5 h-2.5 text-white fill-current animate-pulse" />
            )}
          </div>
        </div>

        <div className="flex justify-between items-center text-[10px] font-bold uppercase tracking-widest text-slate-400 mt-2">
          <span>Upload</span>
          <span>Analysis</span>
          <span>Report</span>
        </div>
      </div>

      <div className="mt-12 flex flex-col items-center gap-3">
        <div className="flex items-center gap-2 bg-emerald-50 text-emerald-700 px-4 py-2 rounded-full border border-emerald-100 shadow-sm">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </span>
          <span className="text-xs font-bold uppercase tracking-tighter">AI Core Active</span>
        </div>
        <p className="text-xs text-slate-400 italic">
          Deep reasoning is underway for your 100+ page policy documents...
        </p>
      </div>
    </div>
  );
};
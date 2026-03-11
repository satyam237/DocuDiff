import React, { useState, useEffect } from 'react';
import { FileDropzone } from './components/FileDropzone';
import { ProcessingState } from './components/ProcessingState';
import { ResultView } from './components/ResultView';
import { compareDocuments } from './services/geminiService';
import { DiffResult, ProcessingStatus } from './types';
import { Files, Zap } from 'lucide-react';
import confetti from 'canvas-confetti';

const App: React.FC = () => {
  const [oldFile, setOldFile] = useState<File | null>(null);
  const [newFile, setNewFile] = useState<File | null>(null);
  const [status, setStatus] = useState<ProcessingStatus>(ProcessingStatus.IDLE);
  const [result, setResult] = useState<DiffResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  // Progress tracking states
  const [progress, setProgress] = useState(0);
  const [progressLabel, setProgressLabel] = useState("");

  const triggerConfetti = () => {
    const duration = 3 * 1000;
    const animationEnd = Date.now() + duration;
    const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 0 };

    const randomInRange = (min: number, max: number) => Math.random() * (max - min) + min;

    const interval: any = setInterval(function() {
      const timeLeft = animationEnd - Date.now();

      if (timeLeft <= 0) {
        return clearInterval(interval);
      }

      const particleCount = 50 * (timeLeft / duration);
      confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 } });
      confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 } });
    }, 250);
  };

  const handleCompare = async () => {
    if (!oldFile || !newFile) return;

    setStatus(ProcessingStatus.ANALYZING);
    setError(null);
    setProgress(5);
    setProgressLabel("Initializing secure pipeline...");

    // Start progress simulation
    const startTime = Date.now();
    const progressInterval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      
      setProgress(prev => {
        if (prev < 20) {
          setProgressLabel("Reading policy documents...");
          return prev + 1;
        }
        if (prev < 40) {
          setProgressLabel("Extracting articles and rules...");
          return prev + 0.5;
        }
        if (prev < 85) {
          setProgressLabel("AI Reasoning: Comparing versions...");
          // Slow down between 40-85 to wait for the API
          return prev + 0.1;
        }
        if (prev < 95) {
          setProgressLabel("Finalizing redlined report...");
          return prev + 0.05;
        }
        return prev;
      });
    }, 200);

    try {
      const diffResult = await compareDocuments(oldFile, newFile);
      
      // Cleanup interval and jump to finish
      clearInterval(progressInterval);
      setProgress(100);
      setProgressLabel("Comparison Complete!");
      
      // Slight delay for user to see 100%
      setTimeout(() => {
        setResult(diffResult);
        setStatus(ProcessingStatus.COMPLETE);
        triggerConfetti();
      }, 800);

    } catch (err) {
      clearInterval(progressInterval);
      console.error(err);
      setError("An error occurred during analysis. Please ensure your documents are valid PDFs and try again.");
      setStatus(ProcessingStatus.ERROR);
      setProgress(0);
    }
  };

  const handleReset = () => {
    setOldFile(null);
    setNewFile(null);
    setResult(null);
    setStatus(ProcessingStatus.IDLE);
    setError(null);
    setProgress(0);
  };

  return (
    <div className="min-h-screen p-4 sm:p-8 md:p-12">
      {/* Background decoration */}
      <div className="fixed top-0 left-0 w-full h-full pointer-events-none overflow-hidden z-[-1]">
        <div className="absolute top-[-20%] right-[-10%] w-[600px] h-[600px] rounded-full bg-green-200/20 blur-3xl"></div>
        <div className="absolute bottom-[-10%] left-[-10%] w-[500px] h-[500px] rounded-full bg-emerald-200/20 blur-3xl"></div>
      </div>

      <header className="max-w-6xl mx-auto mb-12 flex items-center justify-between no-print">
        <div className="flex items-center gap-3">
          <div className="bg-gradient-to-tr from-green-600 to-emerald-400 p-2.5 rounded-xl shadow-lg shadow-green-200">
             <Files className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-800 tracking-tight">DocuDiff<span className="text-green-600">.AI</span></h1>
            <p className="text-xs text-slate-500 font-medium tracking-wide uppercase">Intelligent Document Comparison</p>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto">
        {status === ProcessingStatus.IDLE && (
          <div className="animate-fade-in-up">
            <div className="text-center mb-12 max-w-2xl mx-auto">
              <h2 className="text-4xl font-bold text-slate-800 mb-4 leading-tight">
                Instantly Compare <br/>
                <span className="bg-clip-text text-transparent bg-gradient-to-r from-green-600 to-emerald-500">
                  Document Versions
                </span>
              </h2>
              <p className="text-slate-500 text-lg">
                Upload your old and new PDFs. We'll highlight the changes, additions, and removals in a clean, unified view.
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-8 mb-10">
              <FileDropzone 
                label="Old Version (v1)" 
                file={oldFile} 
                onFileChange={setOldFile} 
              />
              <FileDropzone 
                label="New Version (v2)" 
                file={newFile} 
                onFileChange={setNewFile} 
              />
            </div>

            <div className="flex justify-center">
              <button
                onClick={handleCompare}
                disabled={!oldFile || !newFile}
                className={`
                  group relative px-10 py-4 rounded-full font-semibold text-lg shadow-xl transition-all duration-300
                  ${(!oldFile || !newFile) 
                    ? 'bg-slate-200 text-slate-400 cursor-not-allowed' 
                    : 'bg-gradient-to-r from-green-600 to-emerald-500 text-white hover:shadow-2xl hover:scale-105 hover:shadow-green-500/30'}
                `}
              >
                <span className="flex items-center gap-2">
                  <Zap className={`w-5 h-5 ${(!oldFile || !newFile) ? '' : 'fill-current'}`} />
                  Analyze Differences
                </span>
              </button>
            </div>
          </div>
        )}

        {status === ProcessingStatus.ANALYZING && (
          <ProcessingState progress={progress} label={progressLabel} />
        )}

        {status === ProcessingStatus.COMPLETE && result && (
          <ResultView result={result} onReset={handleReset} />
        )}

        {status === ProcessingStatus.ERROR && (
           <div className="flex flex-col items-center justify-center py-20 text-center animate-fade-in">
             <div className="bg-red-50 p-6 rounded-2xl mb-6">
                <Files className="w-12 h-12 text-red-500" />
             </div>
             <h3 className="text-xl font-bold text-slate-800 mb-2">Comparison Failed</h3>
             <p className="text-slate-500 max-w-md mb-8">{error}</p>
             <button 
                onClick={handleReset}
                className="text-green-600 font-medium hover:underline"
              >
                Try Again
             </button>
           </div>
        )}
      </main>
    </div>
  );
};

export default App;
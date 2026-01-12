
import React, { useState, useCallback } from 'react';
import { AnalysisResult, FileData } from './types';
import { analyzeCodebase } from './services/geminiService';
import Dashboard from './components/Dashboard';

const App: React.FC = () => {
  const [files, setFiles] = useState<FileData[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);

  const processFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    
    setError(null);
    setIsAnalyzing(true);

    try {
      const extractedFiles: FileData[] = [];
      const file = fileList[0];

      if (file.name.endsWith('.zip')) {
        // @ts-ignore - JSZip is loaded via CDN in index.html
        const zip = await JSZip.loadAsync(file);
        const promises: Promise<void>[] = [];

        zip.forEach((relativePath: string, zipEntry: any) => {
          if (!zipEntry.dir) {
            promises.push(
              zipEntry.async('string').then((content: string) => {
                extractedFiles.push({
                  name: relativePath,
                  content,
                  size: content.length,
                });
              })
            );
          }
        });
        await Promise.all(promises);
      } else {
        // Direct folder or file selection
        for (let i = 0; i < fileList.length; i++) {
          const f = fileList[i];
          const content = await f.text();
          extractedFiles.push({
            name: f.name,
            content,
            size: f.size,
          });
        }
      }

      if (extractedFiles.length === 0) {
        throw new Error("No valid code files found in the selection.");
      }

      const analysis = await analyzeCodebase(extractedFiles);
      setResult(analysis);
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred during analysis.");
      console.error(err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFiles(e.dataTransfer.files);
    }
  };

  if (result) {
    return <Dashboard data={result} onReset={() => setResult(null)} />;
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Navigation */}
      <nav className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z" /></svg>
            </div>
            <span className="font-bold text-xl tracking-tight text-slate-800">DebtLens AI</span>
        </div>
        <div className="hidden md:flex gap-6">
            <a href="#" className="text-sm font-medium text-slate-500 hover:text-slate-900 transition">How it works</a>
            <a href="#" className="text-sm font-medium text-slate-500 hover:text-slate-900 transition">Documentation</a>
            <a href="#" className="text-sm font-medium text-slate-500 hover:text-slate-900 transition">Pricing</a>
        </div>
      </nav>

      <main className="flex-grow flex items-center justify-center p-6 bg-slate-50">
        <div className="max-w-4xl w-full">
          <div className="text-center mb-12">
            <h1 className="text-4xl md:text-5xl font-extrabold text-slate-900 mb-4 tracking-tight leading-tight">
              Scale Better with <span className="text-blue-600">Deep Code Insights.</span>
            </h1>
            <p className="text-lg text-slate-600 max-w-2xl mx-auto">
              Analyze multi-language projects for technical debt. Supports Java, C#, Go, Python, React, Docker, and Cloud Configs.
            </p>
          </div>

          <div 
            className={`relative p-12 border-2 border-dashed rounded-3xl transition-all duration-300 text-center ${
              dragActive 
                ? "border-blue-500 bg-blue-50/50 scale-[1.02]" 
                : "border-slate-300 bg-white hover:border-slate-400"
            } ${isAnalyzing ? "opacity-75 pointer-events-none" : ""}`}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
          >
            {isAnalyzing ? (
              <div className="space-y-6">
                <div className="flex justify-center">
                    <div className="relative w-16 h-16">
                        <div className="absolute top-0 left-0 w-full h-full border-4 border-blue-200 rounded-full"></div>
                        <div className="absolute top-0 left-0 w-full h-full border-4 border-blue-600 rounded-full border-t-transparent animate-spin"></div>
                    </div>
                </div>
                <div>
                  <h3 className="text-xl font-bold text-slate-900">Scanning Project Architecture...</h3>
                  <p className="text-slate-500 mt-2">Gemini 3 is evaluating language-specific debt patterns.</p>
                </div>
                <div className="max-w-xs mx-auto space-y-2">
                    <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full bg-blue-600 animate-pulse w-full"></div>
                    </div>
                    <p className="text-[10px] text-slate-400 uppercase tracking-widest font-bold">Cross-File Analysis in Progress</p>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="w-20 h-20 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
                    <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                    </svg>
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-slate-900">Upload Project</h3>
                  <p className="text-slate-500 mt-2 text-sm">Drag your folder or ZIP here. Deep scan for complex logic and infra debt.</p>
                </div>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                    <label className="cursor-pointer px-8 py-3 bg-blue-600 text-white rounded-xl font-semibold shadow-lg shadow-blue-200 hover:bg-blue-700 hover:-translate-y-0.5 transition active:translate-y-0">
                        Select ZIP File
                        <input type="file" className="hidden" accept=".zip" onChange={(e) => processFiles(e.target.files)} />
                    </label>
                    <label className="cursor-pointer px-8 py-3 bg-white border border-slate-200 text-slate-700 rounded-xl font-semibold hover:bg-slate-50 hover:border-slate-300 transition">
                        Select Project Folder
                        <input type="file" className="hidden" multiple onChange={(e) => processFiles(e.target.files)} />
                    </label>
                </div>
                
                <div className="pt-8 border-t border-slate-50">
                    <p className="text-[10px] text-slate-400 uppercase font-bold tracking-[0.2em] mb-4">Supported Technologies</p>
                    <div className="flex flex-wrap justify-center gap-6 opacity-60 grayscale hover:grayscale-0 transition duration-500">
                        <TechIcon label="Java" color="text-orange-600" />
                        <TechIcon label="C#" color="text-purple-600" />
                        <TechIcon label="Go" color="text-cyan-500" />
                        <TechIcon label="Python" color="text-emerald-600" />
                        <TechIcon label="React/TS" color="text-blue-500" />
                        <TechIcon label="Docker" color="text-blue-600" />
                        <TechIcon label="Cloud Config" color="text-amber-500" />
                    </div>
                </div>
              </div>
            )}
          </div>

          {error && (
            <div className="mt-6 p-4 bg-rose-50 border border-rose-100 rounded-xl flex items-start gap-3 animate-in fade-in slide-in-from-bottom-2">
                <svg className="w-5 h-5 text-rose-500 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                <div className="text-sm text-rose-700">
                    <p className="font-bold">Analysis failed</p>
                    <p className="mt-1">{error}</p>
                </div>
            </div>
          )}
        </div>
      </main>

      <footer className="py-8 bg-white border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-sm text-slate-500">© 2024 DebtLens AI. Powered by Gemini 3.</p>
            <div className="flex gap-6 text-sm">
                <a href="#" className="text-slate-400 hover:text-slate-600 transition">API Access</a>
                <a href="#" className="text-slate-400 hover:text-slate-600 transition">Security Policy</a>
                <a href="#" className="text-slate-400 hover:text-slate-600 transition">Open Source</a>
            </div>
        </div>
      </footer>
    </div>
  );
};

const TechIcon = ({ label, color }: { label: string, color: string }) => (
    <div className="flex flex-col items-center gap-2 group">
        <div className={`w-10 h-10 rounded-lg bg-slate-50 flex items-center justify-center transition group-hover:scale-110 group-hover:bg-white group-hover:shadow-sm`}>
            <svg className={`w-6 h-6 ${color}`} viewBox="0 0 24 24" fill="currentColor">
                <path d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
        </div>
        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">{label}</span>
    </div>
);

export default App;

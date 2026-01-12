
import React, { useState } from 'react';
import { Hotspot, Severity } from '../types';

interface HotspotItemProps {
  hotspot: Hotspot;
}

const HotspotItem: React.FC<HotspotItemProps> = ({ hotspot }) => {
  const [isOpen, setIsOpen] = useState(false);

  const severityColors: Record<Severity, string> = {
    [Severity.LOW]: "bg-emerald-100 text-emerald-700",
    [Severity.MEDIUM]: "bg-amber-100 text-amber-700",
    [Severity.HIGH]: "bg-orange-100 text-orange-700",
    [Severity.CRITICAL]: "bg-rose-100 text-rose-700",
  };

  return (
    <div className="border-b last:border-b-0 hover:bg-slate-50 transition-colors">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="w-full text-left p-4 flex items-center justify-between group"
      >
        <div className="flex items-center gap-4 overflow-hidden">
          <div className="flex-shrink-0 w-12 h-12 rounded bg-slate-100 flex items-center justify-center font-bold text-slate-500 text-sm">
            {hotspot.score}
          </div>
          <div className="min-w-0">
            <h4 className="text-sm font-semibold text-slate-900 truncate code-font">{hotspot.filePath}</h4>
            <div className="flex items-center gap-2 mt-1">
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${severityColors[hotspot.severity]}`}>
                {hotspot.severity}
              </span>
              <span className="text-xs text-slate-400">•</span>
              <span className="text-xs text-slate-500">{hotspot.debtType}</span>
              <span className="text-xs text-slate-400">•</span>
              <span className="text-xs text-slate-500">{hotspot.linesOfCode} LoC</span>
            </div>
          </div>
        </div>
        <div className="flex-shrink-0 ml-4">
          <svg className={`w-5 h-5 text-slate-400 transform transition-transform ${isOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="19 9l-7 7-7-7" />
          </svg>
        </div>
      </button>

      {isOpen && (
        <div className="px-12 pb-6 bg-slate-50 border-t border-slate-100 animate-in slide-in-from-top-1 duration-200">
          <div className="pt-4 space-y-4">
            <div>
              <h5 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Observation</h5>
              <p className="text-sm text-slate-700 leading-relaxed">{hotspot.description}</p>
            </div>
            <div className="p-3 bg-white rounded-lg border border-slate-200">
              <h5 className="text-xs font-bold text-emerald-600 uppercase tracking-widest mb-2 flex items-center gap-1">
                <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707-9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>
                Suggested Refactoring
              </h5>
              <p className="text-sm text-slate-600 italic">"{hotspot.suggestion}"</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default HotspotItem;

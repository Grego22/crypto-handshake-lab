import React, { useState, useEffect } from 'react';
import { X, BookOpen, Lightbulb, ShieldAlert, HelpCircle, CheckCircle2, ChevronDown, ChevronUp } from 'lucide-react';
import { CONCEPTS } from '../data/concepts';

export default function ExplainerDrawer({ conceptId, onClose, onSelectConcept, lightMode }) {
  const [showAnswer, setShowAnswer] = useState(false);

  useEffect(() => {
    setShowAnswer(false);
  }, [conceptId]);

  useEffect(() => {
    if (!conceptId) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [conceptId, onClose]);

  if (!conceptId) return null;
  const concept = CONCEPTS[conceptId];
  if (!concept) return null;

  const panelBg = lightMode ? 'bg-white text-slate-900 border-slate-200' : 'bg-slate-900 text-slate-100 border-slate-700';
  const cardBg = lightMode ? 'bg-slate-50 border-slate-200' : 'bg-slate-950/70 border-slate-800';
  const muted = lightMode ? 'text-slate-600' : 'text-slate-400';

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs" onClick={onClose}>
      <aside
        className={`relative w-full max-w-xl h-full overflow-y-auto border-l shadow-2xl p-6 space-y-5 ${panelBg}`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div className="flex items-start justify-between gap-4 border-b border-current/10 pb-4">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-indigo-500/15 text-indigo-400">
              <BookOpen className="w-3.5 h-3.5" />
              {concept.category}
            </span>
            <h2 className="text-xl font-bold tracking-tight">{concept.title}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close explainer"
            className="p-1.5 rounded-lg hover:bg-current/10 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 30-second intuition */}
        <p className={`text-sm leading-relaxed ${lightMode ? 'text-slate-700' : 'text-slate-200'}`}>
          {concept.summary}
        </p>

        {/* Analogy Box */}
        <div className={`rounded-xl border p-4 space-y-1.5 ${lightMode ? 'bg-amber-50 border-amber-200' : 'bg-amber-500/10 border-amber-500/30'}`}>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-500">
            <Lightbulb className="w-4 h-4" />
            Classroom Analogy
          </div>
          <p className={`text-sm leading-relaxed ${lightMode ? 'text-amber-950' : 'text-amber-100'}`}>
            {concept.analogy}
          </p>
        </div>

        {/* How It Works */}
        <div className={`rounded-xl border p-4 space-y-2.5 ${cardBg}`}>
          <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-400">How It Works in Practice</h3>
          <ul className="space-y-2">
            {concept.howItWorks.map((pt, i) => (
              <li key={i} className="flex items-start gap-2.5 text-sm leading-relaxed">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                <span>{pt}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Optional Comparison Table */}
        {concept.comparisonTable && (
          <div className={`rounded-xl border overflow-hidden ${cardBg}`}>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead>
                  <tr className={lightMode ? 'bg-slate-100 border-b border-slate-200' : 'bg-slate-800/80 border-b border-slate-700'}>
                    {concept.comparisonTable.headers.map((h) => (
                      <th key={h} className="px-3 py-2 font-semibold">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-current/10">
                  {concept.comparisonTable.rows.map((row, idx) => (
                    <tr key={idx}>
                      {row.map((cell, ci) => (
                        <td key={ci} className={`px-3 py-2 align-top ${ci === 0 ? 'font-semibold' : muted}`}>
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Real Examples */}
        <div className="space-y-2">
          <h3 className={`text-xs font-bold uppercase tracking-wider ${muted}`}>Real-World Examples</h3>
          <div className="flex flex-wrap gap-2">
            {concept.examples.map((ex) => (
              <span
                key={ex}
                className={`text-xs font-mono px-2.5 py-1 rounded-md border ${
                  lightMode ? 'bg-slate-100 border-slate-300 text-slate-800' : 'bg-slate-800 border-slate-700 text-slate-200'
                }`}
              >
                {ex}
              </span>
            ))}
          </div>
        </div>

        {/* Quantum Impact */}
        <div className={`rounded-xl border p-4 space-y-1.5 ${lightMode ? 'bg-purple-50 border-purple-200' : 'bg-purple-500/10 border-purple-500/30'}`}>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-purple-400">
            <ShieldAlert className="w-4 h-4" />
            Quantum Computing Impact
          </div>
          <p className={`text-xs leading-relaxed ${lightMode ? 'text-purple-950' : 'text-purple-100'}`}>
            {concept.quantumImpact}
          </p>
        </div>

        {/* Class Discussion Question */}
        {concept.classQuestion && (
          <div className={`rounded-xl border p-4 space-y-2.5 ${cardBg}`}>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-sky-400">
              <HelpCircle className="w-4 h-4" />
              Ask Your Class
            </div>
            <p className="text-sm font-medium">{concept.classQuestion.q}</p>
            <button
              type="button"
              onClick={() => setShowAnswer((s) => !s)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-400 hover:text-indigo-300 cursor-pointer"
            >
              {showAnswer ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              {showAnswer ? 'Hide Answer' : 'Reveal Teaching Answer'}
            </button>
            {showAnswer && (
              <p className={`text-xs leading-relaxed pt-2 border-t border-current/10 ${muted}`}>
                {concept.classQuestion.a}
              </p>
            )}
          </div>
        )}

        {/* Quick Jump to Other Concepts */}
        <div className="pt-3 border-t border-current/10 space-y-2">
          <div className={`text-xs font-semibold ${muted}`}>Jump to another concept:</div>
          <div className="flex flex-wrap gap-1.5">
            {Object.values(CONCEPTS).map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => onSelectConcept(c.id)}
                className={`text-xs px-2.5 py-1 rounded-full border transition cursor-pointer ${
                  c.id === conceptId
                    ? 'bg-indigo-600 text-white border-indigo-500'
                    : lightMode
                    ? 'bg-slate-100 border-slate-300 text-slate-700 hover:bg-slate-200'
                    : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'
                }`}
              >
                {c.shortLabel}
              </button>
            ))}
          </div>
        </div>
      </aside>
    </div>
  );
}

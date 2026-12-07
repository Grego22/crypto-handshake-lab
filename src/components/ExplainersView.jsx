import React, { useState } from 'react';
import { BookOpen, Lightbulb, HelpCircle, ShieldAlert, ArrowRight, CheckCircle2, ChevronDown, ChevronUp } from 'lucide-react';
import { CONCEPT_LIST, CONCEPT_CATEGORIES, CONCEPTS } from '../data/concepts';

export default function ExplainersView({ onGoPlayground, onGoLab, lightMode }) {
  const [category, setCategory] = useState('All');
  const [revealed, setRevealed] = useState({});

  const filtered = category === 'All' ? CONCEPT_LIST : CONCEPT_LIST.filter((c) => c.category === category);

  const cardBg = lightMode ? 'bg-white border-slate-200' : 'bg-slate-900/90 border-slate-800';
  const subBg = lightMode ? 'bg-slate-50 border-slate-200' : 'bg-slate-950/70 border-slate-800';
  const muted = lightMode ? 'text-slate-600' : 'text-slate-400';

  const toggleAnswer = (id) => {
    setRevealed((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="space-y-6">
      {/* Intro Hero */}
      <div className={`rounded-2xl border p-6 flex flex-wrap items-center justify-between gap-4 ${cardBg}`}>
        <div className="space-y-1.5 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-indigo-400">
            <BookOpen className="w-4 h-4" />
            College Study Guide &amp; Lecture Explainers
          </div>
          <h2 className="text-xl font-bold tracking-tight">Cryptography &amp; Network Security Fundamentals</h2>
          <p className={`text-sm leading-relaxed ${muted}`}>
            Use these visual explainers and analogies to teach (or review) how asymmetric key exchange, symmetric bulk encryption,
            hybrid post-quantum math, and OSI layers fit together before stepping through live packets.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onGoPlayground}
            className="inline-flex items-center gap-1.5 text-xs font-semibold px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white transition cursor-pointer"
          >
            Try Live WebCrypto Demo
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={onGoLab}
            className={`inline-flex items-center gap-1.5 text-xs font-semibold px-4 py-2 rounded-lg border transition cursor-pointer ${
              lightMode ? 'bg-slate-100 border-slate-300 text-slate-800 hover:bg-slate-200' : 'bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700'
            }`}
          >
            Back to Handshake Lab
          </button>
        </div>
      </div>

      {/* Featured Visual: Symmetric vs Asymmetric Quick-Compare */}
      <div className={`rounded-2xl border p-5 space-y-4 ${cardBg}`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-bold">Core Mental Model: Why Protocols Need BOTH Asymmetric &amp; Symmetric Crypto</h3>
            <p className={`text-xs mt-0.5 ${muted}`}>
              Almost every secure internet protocol (TLS 1.3, IPsec, WireGuard, SSH) runs in two phases:
            </p>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-stretch">
          <div className={`rounded-xl border p-4 space-y-1.5 ${lightMode ? 'bg-indigo-50 border-indigo-200' : 'bg-indigo-500/10 border-indigo-500/30'}`}>
            <div className="text-xs font-bold uppercase tracking-wider text-indigo-400">Phase 1 · Asymmetric (Slow, Public)</div>
            <div className="text-sm font-semibold">Key Exchange &amp; Identity</div>
            <p className={`text-xs leading-relaxed ${muted}`}>
              Strangers exchange public shares (X25519 / ML-KEM) to compute a shared secret in public, and verify digital signatures / certificates.
            </p>
          </div>
          <div className={`rounded-xl border p-4 space-y-1.5 ${lightMode ? 'bg-sky-50 border-sky-200' : 'bg-sky-500/10 border-sky-500/30'}`}>
            <div className="text-xs font-bold uppercase tracking-wider text-sky-400">Bridge · KDF (HKDF / PRF)</div>
            <div className="text-sm font-semibold">Mint Session Keys</div>
            <p className={`text-xs leading-relaxed ${muted}`}>
              Feeds the raw shared secret + handshake transcript into a Key Derivation Function to mint clean 256-bit directional keys and IVs.
            </p>
          </div>
          <div className={`rounded-xl border p-4 space-y-1.5 ${lightMode ? 'bg-emerald-50 border-emerald-200' : 'bg-emerald-500/10 border-emerald-500/30'}`}>
            <div className="text-xs font-bold uppercase tracking-wider text-emerald-500">Phase 2 · Symmetric (Fast, Private)</div>
            <div className="text-sm font-semibold">Bulk AEAD Encryption</div>
            <p className={`text-xs leading-relaxed ${muted}`}>
              Locks gigabytes of web data or Layer-3 VPN packets with AES-256-GCM or ChaCha20-Poly1305 plus a tamper-proof authentication tag.
            </p>
          </div>
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {CONCEPT_CATEGORIES.map((cat) => {
          const active = category === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`text-xs font-semibold px-3.5 py-1.5 rounded-full border transition cursor-pointer ${
                active
                  ? 'bg-indigo-600 text-white border-indigo-500'
                  : lightMode
                  ? 'bg-white border-slate-300 text-slate-700 hover:bg-slate-100'
                  : 'bg-slate-900 border-slate-700 text-slate-300 hover:bg-slate-800'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Concept Cards Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {filtered.map((concept) => {
          const isOpen = !!revealed[concept.id];
          return (
            <article key={concept.id} className={`rounded-2xl border p-5 flex flex-col justify-between gap-4 ${cardBg}`}>
              <div className="space-y-3.5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-wider text-indigo-400">
                      {concept.category}
                    </span>
                    <h3 className="text-lg font-bold tracking-tight mt-0.5">{concept.title}</h3>
                  </div>
                </div>

                <p className={`text-sm leading-relaxed ${lightMode ? 'text-slate-700' : 'text-slate-200'}`}>
                  {concept.summary}
                </p>

                {/* Analogy */}
                <div className={`rounded-xl border p-3.5 space-y-1 ${lightMode ? 'bg-amber-50 border-amber-200' : 'bg-amber-500/10 border-amber-500/25'}`}>
                  <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-500">
                    <Lightbulb className="w-3.5 h-3.5" />
                    Classroom Analogy
                  </div>
                  <p className={`text-xs leading-relaxed ${lightMode ? 'text-amber-950' : 'text-amber-100'}`}>
                    {concept.analogy}
                  </p>
                </div>

                {/* Key Points */}
                <ul className="space-y-1.5">
                  {concept.howItWorks.map((pt, i) => (
                    <li key={i} className={`flex items-start gap-2 text-xs leading-relaxed ${muted}`}>
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>

                {/* Optional Table */}
                {concept.comparisonTable && (
                  <div className={`rounded-xl border overflow-hidden ${subBg}`}>
                    <div className="overflow-x-auto">
                      <table className="w-full text-xs text-left">
                        <thead>
                          <tr className={lightMode ? 'bg-slate-100 border-b border-slate-200' : 'bg-slate-800/80 border-b border-slate-700'}>
                            {concept.comparisonTable.headers.map((h) => (
                              <th key={h} className="px-2.5 py-2 font-semibold">{h}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-current/10">
                          {concept.comparisonTable.rows.map((row, rIdx) => (
                            <tr key={rIdx}>
                              {row.map((cell, cIdx) => (
                                <td key={cIdx} className={`px-2.5 py-1.5 align-top ${cIdx === 0 ? 'font-semibold' : muted}`}>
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
              </div>

              {/* Footer: Quantum + Class Q&A */}
              <div className="space-y-3 pt-3 border-t border-current/10">
                <div className="flex items-start gap-2 text-xs">
                  <ShieldAlert className="w-4 h-4 text-purple-400 shrink-0 mt-0.5" />
                  <span className={muted}>
                    <strong className={lightMode ? 'text-slate-800' : 'text-slate-200'}>Quantum note:</strong> {concept.quantumImpact}
                  </span>
                </div>

                {concept.classQuestion && (
                  <div className={`rounded-xl border p-3 space-y-2 ${subBg}`}>
                    <div className="flex items-start gap-2 text-xs font-medium">
                      <HelpCircle className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                      <span>{concept.classQuestion.q}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleAnswer(concept.id)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-400 hover:text-indigo-300 cursor-pointer"
                    >
                      {isOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                      {isOpen ? 'Hide Discussion Answer' : 'Reveal Discussion Answer'}
                    </button>
                    {isOpen && (
                      <p className={`text-xs leading-relaxed pt-2 border-t border-current/10 ${muted}`}>
                        {concept.classQuestion.a}
                      </p>
                    )}
                  </div>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

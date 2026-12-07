import React, { useState, useEffect, useMemo } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  Eye,
  GraduationCap,
  Cpu,
  BookOpen,
  Lightbulb,
  Info,
  ShieldCheck,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import { LEFT_ENDPOINTS, RIGHT_ENDPOINTS, CLASSROOM_PRESETS, getEndpointPairingNotes } from '../data/endpoints';
import { PROTOCOLS, generateEphemeralKeys, randHex } from '../data/protocols';
import { CONCEPTS } from '../data/concepts';

export default function HandshakeLab({ onOpenConcept, lightMode }) {
  const [protocolId, setProtocolId] = useState('tls13');
  const [leftId, setLeftId] = useState('browser');
  const [rightId, setRightId] = useState('web_server');
  const [kexId, setKexId] = useState('x25519_mlkem768');
  const [cipherId, setCipherId] = useState('aes256');
  const [stepIdx, setStepIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [attackerLens, setAttackerLens] = useState(false);
  const [classroomMode, setClassroomMode] = useState(true);
  const [keys, setKeys] = useState(() => generateEphemeralKeys());

  const proto = PROTOCOLS[protocolId];
  const leftEp = LEFT_ENDPOINTS.find((e) => e.id === leftId) || LEFT_ENDPOINTS[0];
  const rightEp = RIGHT_ENDPOINTS.find((e) => e.id === rightId) || RIGHT_ENDPOINTS[0];
  const kex = proto.kexOptions.find((k) => k.id === kexId) || proto.kexOptions[0];
  const cipher = proto.cipherOptions.find((c) => c.id === cipherId) || proto.cipherOptions[0];

  const { notes: pairingNotes, isMtls } = useMemo(
    () => getEndpointPairingNotes(leftEp, rightEp, protocolId, cipher),
    [leftEp, rightEp, protocolId, cipher]
  );

  const steps = useMemo(
    () => proto.buildSteps(leftEp, rightEp, kex, cipher, keys, { isMtls }),
    [proto, leftEp, rightEp, kex, cipher, keys, isMtls]
  );

  const safeStepIdx = Math.min(stepIdx, steps.length - 1);
  const step = steps[safeStepIdx];

  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => {
      setStepIdx((prev) => {
        if (prev < steps.length - 1) return prev + 1;
        setPlaying(false);
        return prev;
      });
    }, 2800);
    return () => clearInterval(timer);
  }, [playing, steps.length]);

  const handleSelectProtocol = (nextProtoId) => {
    setPlaying(false);
    setProtocolId(nextProtoId);
    const nextProto = PROTOCOLS[nextProtoId];
    setKexId(nextProto.kexOptions[0].id);
    setCipherId(nextProto.cipherOptions[0].id);
    setStepIdx(0);
  };

  const applyPreset = (preset) => {
    setPlaying(false);
    setProtocolId(preset.protocolId);
    setLeftId(preset.leftId);
    setRightId(preset.rightId);
    setKexId(preset.kexId);
    setCipherId(preset.cipherId);
    setStepIdx(0);
  };

  const cardBg = lightMode ? 'bg-white border-slate-200' : 'bg-slate-900/90 border-slate-800';
  const subBg = lightMode ? 'bg-slate-50 border-slate-200' : 'bg-slate-950/70 border-slate-800';
  const muted = lightMode ? 'text-slate-600' : 'text-slate-400';

  return (
    <div className="space-y-5">
      {/* Quick Classroom Scenarios Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className={`text-xs font-semibold mr-1 ${muted}`}>Quick Scenarios:</span>
          {CLASSROOM_PRESETS.map((p) => {
            const isActive =
              p.protocolId === protocolId && p.leftId === leftId && p.rightId === rightId;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => applyPreset(p)}
                className={`text-xs px-2.5 py-1 rounded-full border transition cursor-pointer ${
                  isActive
                    ? 'bg-indigo-600 text-white border-indigo-500 font-semibold'
                    : lightMode
                    ? 'bg-white border-slate-300 text-slate-700 hover:bg-slate-100'
                    : 'bg-slate-900 border-slate-700 text-slate-300 hover:bg-slate-800'
                }`}
              >
                {p.label} <span className="opacity-70">· {p.badge}</span>
              </button>
            );
          })}
        </div>

        {/* Mode Toggles */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setClassroomMode((v) => !v)}
            className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg border transition cursor-pointer ${
              classroomMode
                ? 'bg-indigo-600/15 border-indigo-500/50 text-indigo-400'
                : lightMode
                ? 'bg-white border-slate-300 text-slate-700'
                : 'bg-slate-900 border-slate-700 text-slate-300'
            }`}
          >
            {classroomMode ? <GraduationCap className="w-3.5 h-3.5" /> : <Cpu className="w-3.5 h-3.5" />}
            {classroomMode ? 'Classroom Mode (Plain English)' : 'RFC Spec Mode'}
          </button>

          <button
            type="button"
            onClick={() => setAttackerLens((v) => !v)}
            className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg border transition cursor-pointer ${
              attackerLens
                ? 'bg-amber-500/15 border-amber-500/50 text-amber-500'
                : lightMode
                ? 'bg-white border-slate-300 text-slate-700'
                : 'bg-slate-900 border-slate-700 text-slate-300'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            Attacker Lens: {attackerLens ? 'ON' : 'Off'}
          </button>

          <button
            type="button"
            onClick={() => setKeys(generateEphemeralKeys())}
            className={`inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg border transition cursor-pointer ${
              lightMode
                ? 'bg-white border-slate-300 text-slate-700 hover:bg-slate-100'
                : 'bg-slate-900 border-slate-700 text-slate-300 hover:bg-slate-800'
            }`}
          >
            <RefreshCw className="w-3.5 h-3.5" />
            New Ephemeral Keys
          </button>
        </div>
      </div>

      {/* Main Builder Panel: Pick Protocol + Independent Endpoints + Encryption */}
      <div className={`rounded-2xl border p-5 space-y-5 ${cardBg}`}>
        {/* Row 1: Protocol Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-current/10">
          <div className="flex flex-wrap items-center gap-2">
            {Object.values(PROTOCOLS).map((p) => {
              const active = p.id === protocolId;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => handleSelectProtocol(p.id)}
                  className={`text-xs font-semibold px-3.5 py-2 rounded-lg border transition cursor-pointer ${
                    active
                      ? 'bg-indigo-600 text-white border-indigo-500 shadow-sm'
                      : lightMode
                      ? 'bg-slate-50 border-slate-300 text-slate-700 hover:bg-slate-100'
                      : 'bg-slate-950 border-slate-800 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  {p.name} <span className="opacity-75 font-normal">· {p.subtitle}</span>
                </button>
              );
            })}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onOpenConcept('osiLayers')}
              className={`text-xs font-semibold px-2.5 py-1 rounded-full border cursor-pointer transition ${
                lightMode
                  ? 'bg-sky-50 border-sky-200 text-sky-700 hover:bg-sky-100'
                  : 'bg-sky-500/15 border-sky-500/30 text-sky-300 hover:bg-sky-500/25'
              }`}
            >
              {proto.layerBadge} ↗
            </button>
          </div>
        </div>

        {/* Row 2: Independent Point-and-Click Endpoint Pickers */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Left Endpoint Picker */}
          <div className={`rounded-xl border p-3.5 space-y-2.5 ${subBg}`}>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-400">
                1. Pick Left Endpoint (Initiator / Client)
              </span>
              <span className={`text-xs font-mono ${muted}`}>{leftEp.ip}</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {LEFT_ENDPOINTS.map((ep) => {
                const selected = ep.id === leftId;
                return (
                  <button
                    key={ep.id}
                    type="button"
                    onClick={() => {
                      setPlaying(false);
                      setLeftId(ep.id);
                    }}
                    className={`text-left p-2 rounded-lg border transition cursor-pointer ${
                      selected
                        ? 'bg-indigo-600/15 border-indigo-500 ring-1 ring-indigo-500'
                        : lightMode
                        ? 'bg-white border-slate-200 hover:border-slate-400'
                        : 'bg-slate-900 border-slate-800 hover:border-slate-600'
                    }`}
                  >
                    <div className="flex items-center gap-1.5">
                      <span className="text-base">{ep.icon}</span>
                      <span className="text-xs font-semibold truncate">{ep.shortName}</span>
                    </div>
                    <div className={`text-[11px] truncate mt-0.5 ${muted}`}>{ep.roleTag}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Endpoint Picker */}
          <div className={`rounded-xl border p-3.5 space-y-2.5 ${subBg}`}>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-sky-400">
                2. Pick Right Endpoint (Responder / Server)
              </span>
              <span className={`text-xs font-mono ${muted}`}>{rightEp.ip}</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {RIGHT_ENDPOINTS.map((ep) => {
                const selected = ep.id === rightId;
                return (
                  <button
                    key={ep.id}
                    type="button"
                    onClick={() => {
                      setPlaying(false);
                      setRightId(ep.id);
                    }}
                    className={`text-left p-2 rounded-lg border transition cursor-pointer ${
                      selected
                        ? 'bg-sky-500/15 border-sky-500 ring-1 ring-sky-500'
                        : lightMode
                        ? 'bg-white border-slate-200 hover:border-slate-400'
                        : 'bg-slate-900 border-slate-800 hover:border-slate-600'
                    }`}
                  >
                    <div className="flex items-center gap-1.5">
                      <span className="text-base">{ep.icon}</span>
                      <span className="text-xs font-semibold truncate">{ep.shortName}</span>
                    </div>
                    <div className={`text-[11px] truncate mt-0.5 ${muted}`}>{ep.roleTag}</div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Row 3: Key Exchange & Symmetric Cipher Selectors */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <label className="block space-y-1.5">
            <div className="flex items-center justify-between">
              <span className={`text-xs font-semibold ${muted}`}>
                3. Key Exchange Algorithm (Asymmetric Phase)
              </span>
              <button
                type="button"
                onClick={() => onOpenConcept(kex.hybrid ? 'hybridPq' : 'keyExchange')}
                className="text-xs text-indigo-400 hover:underline cursor-pointer"
              >
                Explain this?
              </button>
            </div>
            <select
              value={kex.id}
              onChange={(e) => {
                setPlaying(false);
                setKexId(e.target.value);
                setStepIdx(0);
              }}
              className={`w-full text-xs font-medium px-3 py-2.5 rounded-lg border focus:outline-none ${
                lightMode ? 'bg-slate-50 border-slate-300 text-slate-900' : 'bg-slate-950 border-slate-700 text-slate-100'
              }`}
            >
              {proto.kexOptions.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>

          <label className="block space-y-1.5">
            <div className="flex items-center justify-between">
              <span className={`text-xs font-semibold ${muted}`}>
                4. Symmetric Bulk Encryption (Data Phase)
              </span>
              <button
                type="button"
                onClick={() => onOpenConcept('symmetric')}
                className="text-xs text-indigo-400 hover:underline cursor-pointer"
              >
                Symmetric vs Asymmetric?
              </button>
            </div>
            <select
              value={cipher.id}
              onChange={(e) => {
                setPlaying(false);
                setCipherId(e.target.value);
              }}
              className={`w-full text-xs font-medium px-3 py-2.5 rounded-lg border focus:outline-none ${
                lightMode ? 'bg-slate-50 border-slate-300 text-slate-900' : 'bg-slate-950 border-slate-700 text-slate-100'
              }`}
            >
              {proto.cipherOptions.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        {/* Dynamic Architecture & Security Strip */}
        <div className="space-y-2.5 pt-3 border-t border-current/10">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              {kex.pq ? (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-500 border border-emerald-500/30 font-semibold">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Quantum-Resistant Key Exchange ({kex.hybrid ? 'Hybrid' : 'PQ'})
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-500 border border-amber-500/30 font-semibold">
                  <ShieldAlert className="w-3.5 h-3.5" />
                  Classical Only (Vulnerable to Harvest-Now, Decrypt-Later)
                </span>
              )}
              <span
                className={`px-2.5 py-0.5 rounded-full border font-medium ${
                  lightMode ? 'bg-slate-100 border-slate-300 text-slate-700' : 'bg-slate-800 border-slate-700 text-slate-200'
                }`}
              >
                {cipher.bits}-bit {cipher.short}
              </span>
              <span
                className={`px-2.5 py-0.5 rounded-full border ${
                  lightMode ? 'bg-slate-50 border-slate-200 text-slate-600' : 'bg-slate-950 border-slate-800 text-slate-400'
                }`}
              >
                ✓ Perfect Forward Secrecy
              </span>
            </div>
            <span className={`font-mono ${muted}`}>{proto.rfcRef}</span>
          </div>

          {/* Endpoint Pairing Teaching Note */}
          {pairingNotes.map((n, i) => (
            <div
              key={i}
              className={`rounded-xl border px-3.5 py-2.5 flex items-start gap-2.5 text-xs ${
                n.tone === 'teach'
                  ? lightMode
                    ? 'bg-amber-50 border-amber-200 text-amber-950'
                    : 'bg-amber-500/10 border-amber-500/30 text-amber-100'
                  : n.tone === 'good'
                  ? lightMode
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                    : 'bg-emerald-500/10 border-emerald-500/25 text-emerald-100'
                  : lightMode
                  ? 'bg-indigo-50 border-indigo-200 text-indigo-950'
                  : 'bg-indigo-500/10 border-indigo-500/30 text-indigo-100'
              }`}
            >
              {n.tone === 'teach' ? (
                <Sparkles className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
              ) : (
                <Info className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
              )}
              <div>
                <strong className="font-semibold">{n.title}:</strong> {n.text}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Interactive Handshake Stage */}
      <div className={`rounded-2xl border p-5 space-y-5 ${cardBg}`}>
        {/* Step Playback Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={safeStepIdx === 0}
              onClick={() => {
                setPlaying(false);
                setStepIdx((i) => Math.max(0, i - 1));
              }}
              className={`inline-flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-lg border disabled:opacity-40 cursor-pointer ${
                lightMode ? 'bg-slate-50 border-slate-300 hover:bg-slate-100' : 'bg-slate-950 border-slate-700 hover:bg-slate-800'
              }`}
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              Prev
            </button>
            <button
              type="button"
              onClick={() => {
                if (!playing && safeStepIdx >= steps.length - 1) setStepIdx(0);
                setPlaying((p) => !p);
              }}
              className="inline-flex items-center gap-1.5 text-xs font-semibold px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white cursor-pointer"
            >
              {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {playing ? 'Pause' : 'Play'}
            </button>
            <button
              type="button"
              disabled={safeStepIdx === steps.length - 1}
              onClick={() => {
                setPlaying(false);
                setStepIdx((i) => Math.min(steps.length - 1, i + 1));
              }}
              className={`inline-flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-lg border disabled:opacity-40 cursor-pointer ${
                lightMode ? 'bg-slate-50 border-slate-300 hover:bg-slate-100' : 'bg-slate-950 border-slate-700 hover:bg-slate-800'
              }`}
            >
              Next
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                setPlaying(false);
                setStepIdx(0);
              }}
              className={`inline-flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-lg cursor-pointer ${muted} hover:text-current`}
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {steps.map((s, idx) => {
              const active = idx === safeStepIdx;
              const done = idx < safeStepIdx;
              return (
                <button
                  key={s.short}
                  type="button"
                  onClick={() => {
                    setPlaying(false);
                    setStepIdx(idx);
                  }}
                  className={`text-xs px-2.5 py-1 rounded-md border transition cursor-pointer ${
                    active
                      ? 'bg-indigo-600 text-white border-indigo-500 font-semibold'
                      : done
                      ? lightMode
                        ? 'bg-indigo-50 border-indigo-200 text-indigo-700'
                        : 'bg-indigo-500/15 border-indigo-500/30 text-indigo-300'
                      : lightMode
                      ? 'bg-slate-50 border-slate-200 text-slate-600'
                      : 'bg-slate-950 border-slate-800 text-slate-400'
                  }`}
                >
                  {s.short}
                </button>
              );
            })}
          </div>
        </div>

        {/* Visual Endpoint ↔ Wire ↔ Endpoint Diagram */}
        <div className={`grid grid-cols-1 md:grid-cols-11 gap-4 items-center p-4 rounded-xl border ${subBg}`}>
          {/* Left Endpoint Box */}
          <div className={`md:col-span-3 p-3.5 rounded-xl border space-y-1.5 ${cardBg}`}>
            <div className="flex items-center justify-between">
              <span className="text-xl">{leftEp.icon}</span>
              <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-400">Initiator</span>
            </div>
            <div className="text-sm font-bold">{leftEp.name}</div>
            <div className={`text-xs font-mono ${muted}`}>
              {leftEp.ip} · {leftEp.innerSubnet}
            </div>
            <div className="text-xs pt-2 border-t border-current/10 font-medium">{step.leftStatus}</div>
          </div>

          {/* Wire / Packet in Flight */}
          <div className="md:col-span-5 flex flex-col items-center justify-center gap-2.5 py-2">
            <div className={`text-xs font-mono font-semibold ${muted}`}>{step.dirLabel}</div>
            <div
              className={`w-full max-w-sm px-4 py-3 rounded-xl border-2 text-center space-y-1 ${
                step.encrypted
                  ? lightMode
                    ? 'bg-emerald-50 border-emerald-400 text-emerald-950'
                    : 'bg-emerald-500/10 border-emerald-500/70 text-emerald-100'
                  : lightMode
                  ? 'bg-amber-50 border-amber-400 text-amber-950'
                  : 'bg-amber-500/10 border-amber-500/70 text-amber-100'
              } ${step.direction === 'right' ? 'anim-right' : step.direction === 'left' ? 'anim-left' : 'anim-both'}`}
            >
              <div className="text-sm font-bold">
                {step.encrypted ? '🔒 ' : '📨 '}
                {step.short}
              </div>
              <div className="text-xs opacity-80">
                {step.cryptoTag} · {step.approxSize}
              </div>
            </div>

            {attackerLens && (
              <div
                className={`w-full max-w-sm px-3 py-2 rounded-lg border text-xs text-center ${
                  lightMode
                    ? 'bg-amber-50 border-amber-300 text-amber-950'
                    : 'bg-amber-500/10 border-amber-500/40 text-amber-100'
                }`}
              >
                <strong>🕵️ Wiretapper View:</strong>{' '}
                {!step.encrypted
                  ? kex.pq
                    ? 'Sees plaintext handshake & records key shares, but CANNOT decrypt even with a future quantum computer.'
                    : `Sees plaintext handshake & records ${kex.classicalName} shares — vulnerable if a future quantum computer breaks them!`
                  : kex.pq
                  ? `Sees only random ciphertext protected by ${cipher.short} + quantum-safe key exchange.`
                  : `Sees random ciphertext today — safe classically, but vulnerable to Harvest-Now, Decrypt-Later without PQ hybrid.`}
              </div>
            )}
          </div>

          {/* Right Endpoint Box */}
          <div className={`md:col-span-3 p-3.5 rounded-xl border space-y-1.5 ${cardBg}`}>
            <div className="flex items-center justify-between">
              <span className="text-xl">{rightEp.icon}</span>
              <span className="text-[11px] font-bold uppercase tracking-wider text-sky-400">Responder</span>
            </div>
            <div className="text-sm font-bold">{rightEp.name}</div>
            <div className={`text-xs font-mono ${muted}`}>
              {rightEp.ip} · {rightEp.innerSubnet}
            </div>
            <div className="text-xs pt-2 border-t border-current/10 font-medium">{step.rightStatus}</div>
          </div>
        </div>

        {/* Step Explanation (Classroom Plain-English OR RFC Spec) + Clickable Concept Chips */}
        <div className={`rounded-xl border p-4 space-y-3 ${subBg}`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-bold tracking-tight">{step.title}</h2>
            <span
              className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${
                step.encrypted
                  ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-500'
                  : 'bg-amber-500/15 border-amber-500/40 text-amber-500'
              }`}
            >
              {step.cryptoTag}
            </span>
          </div>

          <p className={`text-sm leading-relaxed ${lightMode ? 'text-slate-700' : 'text-slate-200'}`}>
            {classroomMode ? step.plainEnglish : step.technicalDesc}
          </p>

          {classroomMode && step.analogy && (
            <div
              className={`rounded-lg border px-3.5 py-2.5 flex items-start gap-2 text-xs ${
                lightMode
                  ? 'bg-amber-50 border-amber-200 text-amber-950'
                  : 'bg-amber-500/10 border-amber-500/25 text-amber-100'
              }`}
            >
              <Lightbulb className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
              <div>
                <strong>How to explain in class:</strong> {step.analogy}
              </div>
            </div>
          )}

          {/* Clickable Concept Explainers */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className={`inline-flex items-center gap-1 text-xs font-semibold ${muted}`}>
              <BookOpen className="w-3.5 h-3.5" />
              Click to open explainer:
            </span>
            {step.conceptIds.map((cid) => {
              const c = CONCEPTS[cid];
              if (!c) return null;
              return (
                <button
                  key={cid}
                  type="button"
                  onClick={() => onOpenConcept(cid)}
                  className={`text-xs font-medium px-2.5 py-1 rounded-full border transition cursor-pointer ${
                    lightMode
                      ? 'bg-white border-indigo-200 text-indigo-700 hover:bg-indigo-50'
                      : 'bg-indigo-500/10 border-indigo-500/30 text-indigo-300 hover:bg-indigo-500/20'
                  }`}
                >
                  ? {c.shortLabel}
                </button>
              );
            })}
          </div>
        </div>

        {/* OSI Encapsulation Stack */}
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className={`font-semibold ${muted}`}>On-the-Wire Packet Encapsulation (OSI Layers)</span>
            <span className={muted}>{step.encapNote}</span>
          </div>
          <div className="flex flex-wrap items-stretch gap-1.5">
            {step.encap.map((seg, i) => {
              let cls = lightMode
                ? 'bg-slate-100 border-slate-300 text-slate-700'
                : 'bg-slate-950 border-slate-700 text-slate-300';
              if (seg.type === 'warn') {
                cls = lightMode
                  ? 'bg-amber-50 border-amber-400 text-amber-900 font-semibold'
                  : 'bg-amber-500/15 border-amber-500/50 text-amber-200 font-semibold';
              } else if (seg.type === 'enc') {
                cls = lightMode
                  ? 'bg-emerald-50 border-emerald-500 text-emerald-900 font-semibold flex-1'
                  : 'bg-emerald-500/15 border-emerald-500/60 text-emerald-200 font-semibold flex-1';
              } else if (seg.type === 'auth') {
                cls = lightMode
                  ? 'bg-indigo-50 border-indigo-400 text-indigo-900 font-semibold'
                  : 'bg-indigo-500/15 border-indigo-500/50 text-indigo-200 font-semibold';
              }
              return (
                <div key={i} className={`text-xs px-3 py-2 rounded-lg border ${cls}`}>
                  {seg.label}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom Inspector: Wire Fields & Key Schedule */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Packet Payload Inspector */}
        <div className={`rounded-2xl border p-5 space-y-3.5 ${cardBg}`}>
          <div className="flex items-center justify-between pb-2.5 border-b border-current/10">
            <h3 className="text-sm font-bold">Packet Payload Inspector</h3>
            <span className={`text-xs font-mono ${muted}`}>{step.approxSize}</span>
          </div>
          <div className="space-y-2.5">
            {step.fields.map((f, idx) => {
              const badgeCls =
                f.vis === 'enc'
                  ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-500'
                  : f.vis === 'auth'
                  ? 'border-indigo-500/40 bg-indigo-500/10 text-indigo-400'
                  : 'border-amber-500/40 bg-amber-500/10 text-amber-500';
              const badgeLabel = f.vis === 'enc' ? 'Encrypted' : f.vis === 'auth' ? 'Auth / Integrity' : 'Plaintext';

              return (
                <div key={idx} className={`p-3 rounded-xl border space-y-1 ${subBg}`}>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold">{f.name}</span>
                      {f.conceptId && (
                        <button
                          type="button"
                          onClick={() => onOpenConcept(f.conceptId)}
                          className="text-[11px] text-indigo-400 hover:underline cursor-pointer"
                        >
                          [explain]
                        </button>
                      )}
                    </div>
                    <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${badgeCls}`}>
                      {badgeLabel}
                    </span>
                  </div>
                  <div className="text-xs font-mono break-all">
                    {attackerLens && f.vis === 'enc' ? (
                      <span className={muted}>0x{randHex(10)}… [unreadable ciphertext on wire]</span>
                    ) : (
                      <span>{f.val}</span>
                    )}
                  </div>
                  <div className={`text-xs ${muted}`}>{f.note}</div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Key Derivation Pipeline */}
        <div className={`rounded-2xl border p-5 space-y-3.5 ${cardBg}`}>
          <div className="flex items-center justify-between pb-2.5 border-b border-current/10">
            <h3 className="text-sm font-bold">Key Derivation &amp; Secrets</h3>
            <button
              type="button"
              onClick={() => onOpenConcept('hkdf')}
              className="text-xs font-mono text-indigo-400 hover:underline cursor-pointer"
            >
              {proto.kdfLabel} ↗
            </button>
          </div>
          <div className="space-y-2.5">
            {step.kdf.map((item, idx) => {
              const boxCls = item.active
                ? item.locked
                  ? lightMode
                    ? 'border-emerald-300 bg-emerald-50/60'
                    : 'border-emerald-500/40 bg-emerald-500/5'
                  : lightMode
                  ? 'border-indigo-300 bg-indigo-50/60'
                  : 'border-indigo-500/40 bg-indigo-500/5'
                : `${subBg} opacity-60`;

              return (
                <div key={idx} className={`p-3 rounded-xl border flex items-start justify-between gap-3 ${boxCls}`}>
                  <div className="space-y-0.5">
                    <div className="text-xs font-bold">
                      {item.locked ? '🔑 ' : item.active ? '⚡ ' : '○ '}
                      {item.stage}
                    </div>
                    <div className={`text-xs font-mono break-all ${muted}`}>{item.val}</div>
                  </div>
                  {idx < step.kdf.length - 1 && <span className={`text-xs ${muted}`}>↓</span>}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

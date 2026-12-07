import React, { useState } from 'react';
import { KeyRound, Lock, Unlock, ShieldAlert, CheckCircle2, RefreshCw, Sparkles, Calculator } from 'lucide-react';

function bufToHex(buffer, limitBytes = 32) {
  const bytes = new Uint8Array(buffer);
  const shown = bytes.slice(0, limitBytes);
  const hex = Array.from(shown, (b) => b.toString(16).padStart(2, '0')).join('');
  return bytes.length > limitBytes ? `${hex}… (${bytes.length} B)` : hex;
}

function modPow(base, exp, mod) {
  let result = 1n;
  let b = BigInt(base) % BigInt(mod);
  let e = BigInt(exp);
  const m = BigInt(mod);
  while (e > 0n) {
    if (e % 2n === 1n) result = (result * b) % m;
    e = e >> 1n;
    b = (b * b) % m;
  }
  return Number(result);
}

export default function LiveCryptoPlayground({ onOpenConcept, lightMode }) {
  // Real WebCrypto Lab state
  const [message, setMessage] = useState('Tuition payment: $4,200 — CS 401 Network Security');
  const [aesBits, setAesBits] = useState(256);
  const [cryptoState, setCryptoState] = useState(null);
  const [tampered, setTampered] = useState(false);
  const [decryptResult, setDecryptResult] = useState(null);
  const [busy, setBusy] = useState(false);

  // Diffie-Hellman Toy Math state
  const [prime] = useState(23);
  const [generator] = useState(5);
  const [aliceSecret, setAliceSecret] = useState(6);
  const [bobSecret, setBobSecret] = useState(15);

  const alicePublic = modPow(generator, aliceSecret, prime);
  const bobPublic = modPow(generator, bobSecret, prime);
  const aliceShared = modPow(bobPublic, aliceSecret, prime);
  const bobShared = modPow(alicePublic, bobSecret, prime);

  const cardBg = lightMode ? 'bg-white border-slate-200' : 'bg-slate-900/90 border-slate-800';
  const subBg = lightMode ? 'bg-slate-50 border-slate-200' : 'bg-slate-950/70 border-slate-800';
  const muted = lightMode ? 'text-slate-600' : 'text-slate-400';

  async function runRealHandshakeAndEncrypt(customMsg = message, bits = aesBits) {
    setBusy(true);
    setTampered(false);
    setDecryptResult(null);
    try {
      // 1. Asymmetric ECDH P-256 ephemeral key pairs for Alice & Bob
      const alicePair = await window.crypto.subtle.generateKey(
        { name: 'ECDH', namedCurve: 'P-256' },
        true,
        ['deriveBits']
      );
      const bobPair = await window.crypto.subtle.generateKey(
        { name: 'ECDH', namedCurve: 'P-256' },
        true,
        ['deriveBits']
      );

      const alicePubRaw = await window.crypto.subtle.exportKey('raw', alicePair.publicKey);
      const bobPubRaw = await window.crypto.subtle.exportKey('raw', bobPair.publicKey);

      // 2. Both compute raw ECDH shared secret independently
      const aliceSharedBits = await window.crypto.subtle.deriveBits(
        { name: 'ECDH', public: bobPair.publicKey },
        alicePair.privateKey,
        256
      );
      const bobSharedBits = await window.crypto.subtle.deriveBits(
        { name: 'ECDH', public: alicePair.publicKey },
        bobPair.privateKey,
        256
      );

      // 3. HKDF-SHA256 -> Symmetric AES-GCM key
      const salt = window.crypto.getRandomValues(new Uint8Array(16));
      const info = new TextEncoder().encode('crypto-handshake-lab-demo');

      const aliceHkdfBase = await window.crypto.subtle.importKey('raw', aliceSharedBits, 'HKDF', false, ['deriveKey']);
      const bobHkdfBase = await window.crypto.subtle.importKey('raw', bobSharedBits, 'HKDF', false, ['deriveKey']);

      const aliceAesKey = await window.crypto.subtle.deriveKey(
        { name: 'HKDF', hash: 'SHA-256', salt, info },
        aliceHkdfBase,
        { name: 'AES-GCM', length: bits },
        true,
        ['encrypt', 'decrypt']
      );
      const bobAesKey = await window.crypto.subtle.deriveKey(
        { name: 'HKDF', hash: 'SHA-256', salt, info },
        bobHkdfBase,
        { name: 'AES-GCM', length: bits },
        true,
        ['encrypt', 'decrypt']
      );

      const aesKeyRaw = await window.crypto.subtle.exportKey('raw', aliceAesKey);

      // 4. Symmetric AEAD AES-GCM Encryption
      const iv = window.crypto.getRandomValues(new Uint8Array(12));
      const plaintextBytes = new TextEncoder().encode(customMsg);
      const ciphertextBuf = await window.crypto.subtle.encrypt(
        { name: 'AES-GCM', iv },
        aliceAesKey,
        plaintextBytes
      );

      // Verify clean decryption by Bob
      const decryptedBuf = await window.crypto.subtle.decrypt(
        { name: 'AES-GCM', iv },
        bobAesKey,
        ciphertextBuf
      );

      setCryptoState({
        bits,
        alicePubHex: bufToHex(alicePubRaw, 18),
        bobPubHex: bufToHex(bobPubRaw, 18),
        aliceSharedHex: bufToHex(aliceSharedBits, 24),
        bobSharedHex: bufToHex(bobSharedBits, 24),
        aesKeyHex: bufToHex(aesKeyRaw, 32),
        ivHex: bufToHex(iv, 12),
        ciphertextBytes: new Uint8Array(ciphertextBuf),
        bobAesKey,
        iv,
      });

      setDecryptResult({
        ok: true,
        text: new TextDecoder().decode(decryptedBuf),
      });
    } catch (err) {
      setDecryptResult({ ok: false, error: err.message || 'WebCrypto failed in this browser context.' });
    } finally {
      setBusy(false);
    }
  }

  async function testDecrypt(withTamper) {
    if (!cryptoState) return;
    setTampered(withTamper);
    const bytes = new Uint8Array(cryptoState.ciphertextBytes);
    if (withTamper && bytes.length > 0) {
      bytes[0] = bytes[0] ^ 0x01; // Flip a single bit on the wire!
    }
    try {
      const plainBuf = await window.crypto.subtle.decrypt(
        { name: 'AES-GCM', iv: cryptoState.iv },
        cryptoState.bobAesKey,
        bytes
      );
      setDecryptResult({ ok: true, text: new TextDecoder().decode(plainBuf) });
    } catch {
      setDecryptResult({
        ok: false,
        error: 'AEAD Authentication Tag FAILED! Bob detected a 1-bit modification on the wire and rejected the packet.',
      });
    }
  }

  return (
    <div className="space-y-6">
      {/* Real Browser WebCrypto Demo */}
      <section className={`rounded-2xl border p-6 space-y-5 ${cardBg}`}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-500">
              <Sparkles className="w-4 h-4" />
              Live Browser Cryptography (Real WebCrypto API)
            </div>
            <h2 className="text-xl font-bold tracking-tight">Run a Real Asymmetric → HKDF → Symmetric AES-GCM Flow</h2>
            <p className={`text-sm ${muted}`}>
              Nothing here is faked! Your browser executes real <strong>ECDH P-256</strong> key exchange, real{' '}
              <strong>HKDF-SHA256</strong> key derivation, and real <strong>AES-GCM</strong> authenticated encryption.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => onOpenConcept('asymmetric')}
              className="text-xs font-medium px-2.5 py-1 rounded-full border border-indigo-500/40 text-indigo-400 hover:bg-indigo-500/10 cursor-pointer"
            >
              ? Asymmetric
            </button>
            <button
              type="button"
              onClick={() => onOpenConcept('hkdf')}
              className="text-xs font-medium px-2.5 py-1 rounded-full border border-sky-500/40 text-sky-400 hover:bg-sky-500/10 cursor-pointer"
            >
              ? HKDF
            </button>
            <button
              type="button"
              onClick={() => onOpenConcept('aead')}
              className="text-xs font-medium px-2.5 py-1 rounded-full border border-emerald-500/40 text-emerald-500 hover:bg-emerald-500/10 cursor-pointer"
            >
              ? AEAD / AES-GCM
            </button>
          </div>
        </div>

        {/* Inputs */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
          <label className="md:col-span-7 block space-y-1.5">
            <span className={`text-xs font-semibold ${muted}`}>Plaintext Message to Encrypt</span>
            <input
              type="text"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className={`w-full text-sm px-3 py-2.5 rounded-lg border focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                lightMode ? 'bg-slate-50 border-slate-300 text-slate-900' : 'bg-slate-950 border-slate-700 text-slate-100'
              }`}
            />
          </label>
          <label className="md:col-span-2 block space-y-1.5">
            <span className={`text-xs font-semibold ${muted}`}>Symmetric Key Size</span>
            <select
              value={aesBits}
              onChange={(e) => setAesBits(Number(e.target.value))}
              className={`w-full text-sm px-3 py-2.5 rounded-lg border focus:outline-none ${
                lightMode ? 'bg-slate-50 border-slate-300 text-slate-900' : 'bg-slate-950 border-slate-700 text-slate-100'
              }`}
            >
              <option value={256}>AES-256-GCM</option>
              <option value={128}>AES-128-GCM</option>
            </select>
          </label>
          <div className="md:col-span-3">
            <button
              type="button"
              disabled={busy}
              onClick={() => runRealHandshakeAndEncrypt()}
              className="w-full inline-flex items-center justify-center gap-2 text-sm font-semibold px-4 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white transition cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${busy ? 'animate-spin' : ''}`} />
              Run Live Crypto
            </button>
          </div>
        </div>

        {/* Live Output Pipeline */}
        {cryptoState ? (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {/* Phase 1 */}
              <div className={`rounded-xl border p-4 space-y-2 ${subBg}`}>
                <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-indigo-400">
                  <KeyRound className="w-3.5 h-3.5" />
                  1. Asymmetric ECDH (P-256)
                </div>
                <div className="space-y-1 text-xs">
                  <div className={muted}>Alice Public Share:</div>
                  <div className="font-mono break-all text-indigo-300">{cryptoState.alicePubHex}</div>
                  <div className={`${muted} pt-1`}>Bob Public Share:</div>
                  <div className="font-mono break-all text-indigo-300">{cryptoState.bobPubHex}</div>
                  <div className="pt-2 border-t border-current/10 text-emerald-500 font-semibold flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Identical Shared Secret Derived!
                  </div>
                  <div className="font-mono break-all opacity-80">{cryptoState.aliceSharedHex}</div>
                </div>
              </div>

              {/* Phase 2 */}
              <div className={`rounded-xl border p-4 space-y-2 ${subBg}`}>
                <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-sky-400">
                  <Lock className="w-3.5 h-3.5" />
                  2. HKDF → AES-{cryptoState.bits}-GCM Key
                </div>
                <div className="space-y-1 text-xs">
                  <div className={muted}>Derived {cryptoState.bits}-bit Symmetric Key:</div>
                  <div className="font-mono break-all text-sky-400">{cryptoState.aesKeyHex}</div>
                  <div className={`${muted} pt-1`}>Random 96-bit Nonce / IV:</div>
                  <div className="font-mono break-all">{cryptoState.ivHex}</div>
                  <p className={`pt-2 border-t border-current/10 leading-relaxed ${muted}`}>
                    Now the slow asymmetric phase is finished. Both peers hold this exact {cryptoState.bits}-bit AES key.
                  </p>
                </div>
              </div>

              {/* Phase 3 */}
              <div className={`rounded-xl border p-4 space-y-2 ${subBg}`}>
                <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-500">
                  <Unlock className="w-3.5 h-3.5" />
                  3. Ciphertext + 16-Byte AEAD Tag
                </div>
                <div className="space-y-1 text-xs">
                  <div className={muted}>Sent Over the Wire (Unreadable):</div>
                  <div className="font-mono break-all text-amber-400">
                    {bufToHex(cryptoState.ciphertextBytes, 28)}
                  </div>
                  <div className="pt-2 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => testDecrypt(true)}
                      className="text-xs font-semibold px-2.5 py-1.5 rounded-md bg-rose-600 hover:bg-rose-500 text-white cursor-pointer"
                    >
                      ⚡ Flip 1 Bit (Tamper!)
                    </button>
                    {tampered && (
                      <button
                        type="button"
                        onClick={() => testDecrypt(false)}
                        className="text-xs font-semibold px-2.5 py-1.5 rounded-md bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer"
                      >
                        Restore Original Packet
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Bob's Decryption Verdict */}
            {decryptResult && (
              <div
                className={`rounded-xl border p-4 flex items-start gap-3 ${
                  decryptResult.ok
                    ? lightMode
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                      : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-200'
                    : lightMode
                    ? 'bg-rose-50 border-rose-200 text-rose-900'
                    : 'bg-rose-500/10 border-rose-500/40 text-rose-200'
                }`}
              >
                {decryptResult.ok ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                ) : (
                  <ShieldAlert className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
                )}
                <div className="space-y-0.5 text-sm">
                  <div className="font-bold">
                    {decryptResult.ok ? 'Bob Decrypted & Verified AEAD Tag Successfully' : 'Tampering Detected — Decryption Blocked!'}
                  </div>
                  <div className="font-mono text-xs break-all">
                    {decryptResult.ok ? `"${decryptResult.text}"` : decryptResult.error}
                  </div>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className={`rounded-xl border border-dashed p-6 text-center text-sm ${muted} ${subBg}`}>
            Click <strong>Run Live Crypto</strong> above to generate real ephemeral ECDH keys in your browser, derive a live AES-{aesBits}-GCM key via HKDF, and test tampering!
          </div>
        )}
      </section>

      {/* Interactive Diffie-Hellman Toy Math Visualizer */}
      <section className={`rounded-2xl border p-6 space-y-5 ${cardBg}`}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-amber-500">
              <Calculator className="w-4 h-4" />
              Classroom Math Toy — Diffie-Hellman by Hand
            </div>
            <h2 className="text-xl font-bold tracking-tight">How Two Strangers Agree on a Secret Number in Public</h2>
            <p className={`text-sm ${muted}`}>
              Real protocols use 256-bit elliptic curves, but the core idea works with tiny numbers you can check on a whiteboard!
              Slide Alice’s secret <strong>a</strong> and Bob’s secret <strong>b</strong> below.
            </p>
          </div>
          <div className={`text-xs font-mono px-3 py-2 rounded-lg border ${subBg}`}>
            Public Parameters: <strong>p = {prime}</strong>, <strong>g = {generator}</strong>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
          {/* Alice */}
          <div className={`rounded-xl border p-4 space-y-3 ${subBg}`}>
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-indigo-400">👩🏽‍💻 Alice (Private)</span>
              <span className="text-xs font-mono px-2 py-0.5 rounded bg-indigo-500/15 text-indigo-400">secret a = {aliceSecret}</span>
            </div>
            <label className="block space-y-1">
              <span className={`text-xs ${muted}`}>Pick Alice’s secret number (never sent!):</span>
              <input
                type="range"
                min="2"
                max="20"
                value={aliceSecret}
                onChange={(e) => setAliceSecret(Number(e.target.value))}
                className="w-full accent-indigo-500"
              />
            </label>
            <div className="text-xs font-mono space-y-1 pt-2 border-t border-current/10">
              <div>Public A = {generator}^{aliceSecret} mod {prime} = <strong className="text-amber-400">{alicePublic}</strong></div>
              <div>Receives Bob’s B = <strong className="text-amber-400">{bobPublic}</strong></div>
              <div className="pt-1 text-emerald-500 font-bold">
                Secret = {bobPublic}^{aliceSecret} mod {prime} = {aliceShared}
              </div>
            </div>
          </div>

          {/* Public Wire (Eavesdropper) */}
          <div className={`rounded-xl border p-4 flex flex-col justify-between space-y-3 ${lightMode ? 'bg-amber-50 border-amber-200' : 'bg-amber-500/10 border-amber-500/30'}`}>
            <div className="text-sm font-bold text-amber-500">🕵️ Public Wire (Eve Sees Only This)</div>
            <div className="space-y-2 text-xs font-mono">
              <div className="flex justify-between">
                <span>Public p, g:</span>
                <strong>p = {prime}, g = {generator}</strong>
              </div>
              <div className="flex justify-between">
                <span>Alice → Bob (A):</span>
                <strong>{alicePublic}</strong>
              </div>
              <div className="flex justify-between">
                <span>Bob → Alice (B):</span>
                <strong>{bobPublic}</strong>
              </div>
            </div>
            <p className={`text-xs leading-relaxed ${lightMode ? 'text-amber-950' : 'text-amber-100'}`}>
              With a huge 256-bit group, Eve sees <strong>p, g, A, B</strong> — yet cannot practically recover <strong>a</strong>, <strong>b</strong>, or the shared secret <strong>{aliceShared}</strong>!
            </p>
          </div>

          {/* Bob */}
          <div className={`rounded-xl border p-4 space-y-3 ${subBg}`}>
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-sky-400">👨🏻‍💻 Bob (Private)</span>
              <span className="text-xs font-mono px-2 py-0.5 rounded bg-sky-500/15 text-sky-400">secret b = {bobSecret}</span>
            </div>
            <label className="block space-y-1">
              <span className={`text-xs ${muted}`}>Pick Bob’s secret number (never sent!):</span>
              <input
                type="range"
                min="2"
                max="20"
                value={bobSecret}
                onChange={(e) => setBobSecret(Number(e.target.value))}
                className="w-full accent-sky-500"
              />
            </label>
            <div className="text-xs font-mono space-y-1 pt-2 border-t border-current/10">
              <div>Public B = {generator}^{bobSecret} mod {prime} = <strong className="text-amber-400">{bobPublic}</strong></div>
              <div>Receives Alice’s A = <strong className="text-amber-400">{alicePublic}</strong></div>
              <div className="pt-1 text-emerald-500 font-bold">
                Secret = {alicePublic}^{bobSecret} mod {prime} = {bobShared}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

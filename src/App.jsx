import React, { useState } from 'react';
import { Shield, BookOpen, FlaskConical, Network, Sun, Moon } from 'lucide-react';
import HandshakeLab from './components/HandshakeLab';
import ExplainersView from './components/ExplainersView';
import LiveCryptoPlayground from './components/LiveCryptoPlayground';
import ExplainerDrawer from './components/ExplainerDrawer';

export default function App() {
  const [activeTab, setActiveTab] = useState('lab');
  const [drawerConceptId, setDrawerConceptId] = useState(null);
  const [lightMode, setLightMode] = useState(false);

  const pageBg = lightMode ? 'bg-slate-100 text-slate-900' : 'bg-slate-950 text-slate-100';
  const navBg = lightMode ? 'bg-white/90 border-slate-200' : 'bg-slate-900/90 border-slate-800';
  const muted = lightMode ? 'text-slate-600' : 'text-slate-400';

  const navItems = [
    { id: 'lab', label: 'Handshake & Tunnel Lab', icon: Network },
    { id: 'explainers', label: 'Crypto Explainers', icon: BookOpen },
    { id: 'playground', label: 'Live WebCrypto Playground', icon: FlaskConical },
  ];

  return (
    <div className={`min-h-screen transition-colors ${pageBg}`}>
      {/* Sticky Top Header */}
      <header className={`sticky top-0 z-30 border-b backdrop-blur-md ${navBg}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-sm">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-base font-bold tracking-tight leading-tight">
                Crypto Handshake &amp; Tunnel Lab
              </h1>
              <p className={`text-xs ${muted}`}>
                Interactive Teaching Sandbox · TLS 1.3, IPsec (L3), WireGuard &amp; Post-Quantum
              </p>
            </div>
          </div>

          {/* Nav Tabs + Theme Toggle */}
          <div className="flex flex-wrap items-center gap-2">
            <nav className="flex items-center gap-1 p-1 rounded-xl border border-current/10 bg-current/5">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg transition cursor-pointer ${
                      active
                        ? 'bg-indigo-600 text-white shadow-xs'
                        : lightMode
                        ? 'text-slate-700 hover:bg-slate-200/70'
                        : 'text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {item.label}
                  </button>
                );
              })}
            </nav>

            <button
              type="button"
              onClick={() => setLightMode((v) => !v)}
              title={lightMode ? 'Switch to Dark Mode' : 'Switch to Classroom Light Mode (Projector Friendly)'}
              className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-2 rounded-lg border transition cursor-pointer ${
                lightMode
                  ? 'bg-white border-slate-300 text-slate-700 hover:bg-slate-100'
                  : 'bg-slate-900 border-slate-700 text-slate-300 hover:bg-slate-800'
              }`}
            >
              {lightMode ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">{lightMode ? 'Dark' : 'Projector Light'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        {activeTab === 'lab' && (
          <HandshakeLab
            onOpenConcept={(cid) => setDrawerConceptId(cid)}
            lightMode={lightMode}
          />
        )}
        {activeTab === 'explainers' && (
          <ExplainersView
            onGoPlayground={() => setActiveTab('playground')}
            onGoLab={() => setActiveTab('lab')}
            lightMode={lightMode}
          />
        )}
        {activeTab === 'playground' && (
          <LiveCryptoPlayground
            onOpenConcept={(cid) => setDrawerConceptId(cid)}
            lightMode={lightMode}
          />
        )}
      </main>

      {/* Slide-Over Concept Explainer Drawer */}
      <ExplainerDrawer
        conceptId={drawerConceptId}
        onClose={() => setDrawerConceptId(null)}
        onSelectConcept={(cid) => setDrawerConceptId(cid)}
        lightMode={lightMode}
      />
    </div>
  );
}

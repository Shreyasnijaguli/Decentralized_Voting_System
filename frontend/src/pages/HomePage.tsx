import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Zap, Activity, ArrowRight, LockKeyhole } from 'lucide-react';

export function HomePage() {
  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative px-6 pt-24 pb-32 max-w-7xl mx-auto flex flex-col items-center text-center overflow-hidden w-full">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-brand-500/20 rounded-full blur-[120px] pointer-events-none -z-10" />
        
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-cyber-teal font-medium text-sm mb-8 animate-fade-in-up">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyber-teal opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-cyber-teal"></span>
          </span>
          Next-Gen Trust & Verification Protocol
        </div>

        <h1 className="text-5xl md:text-7xl font-display font-extrabold tracking-tight mb-6 animate-fade-in-up drop-shadow-xl">
          Democracy, Verified by <br className="hidden md:block"/>
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-400 via-cyber-teal to-brand-300">Cryptography.</span>
        </h1>
        
        <p className="text-slate-400 text-lg md:text-xl max-w-2xl mb-12 animate-fade-in-up delay-100">
          TransparentChain implements irrefutable Ethereum smart contracts and Zero-Knowledge principles to build a tamper-proof polling system where every vote is unconditionally verifiable.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 animate-fade-in-up delay-200">
          <Link to="/registry" className="btn-primary px-8 py-4 text-lg hover:scale-105 flex items-center justify-center gap-2">
            Enter Registry <ArrowRight className="w-5 h-5" />
          </Link>
          <Link to="/about" className="btn-ghost px-8 py-4 text-lg flex items-center justify-center gap-2">
            How it Works
          </Link>
        </div>
      </section>

      {/* Feature Section */}
      <section className="px-6 py-24 bg-slate-900/50 border-y border-white/5">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
          
          <div className="card-glass p-8 hover:bg-white/10 transition-colors duration-300 group">
            <div className="w-14 h-14 rounded-2xl bg-brand-500/20 text-brand-400 flex items-center justify-center mb-6 group-hover:glow-brand transition-all">
              <ShieldCheck className="w-7 h-7" />
            </div>
            <h3 className="text-xl font-bold text-white mb-3 font-display">On-Chain Immutability</h3>
            <p className="text-slate-400 leading-relaxed">
              Every submitted ballot is mathematically bound to an Ethereum smart contract. Once sealed, no administrator or entity can mutate the ledger.
            </p>
          </div>

          <div className="card-glass p-8 hover:bg-white/10 transition-colors duration-300 group">
            <div className="w-14 h-14 rounded-2xl bg-cyber-pink/20 text-cyber-pink flex items-center justify-center mb-6 shadow-[0_0_15px_rgba(240,171,252,0.2)]">
              <LockKeyhole className="w-7 h-7" />
            </div>
            <h3 className="text-xl font-bold text-white mb-3 font-display">Zero-Knowledge Security</h3>
            <p className="text-slate-400 leading-relaxed">
              Rigid 256-bit hash encryption logic strips PII variables from your vote entirely, obscuring identity completely without sacrificing public verifiability.
            </p>
          </div>

          <div className="card-glass p-8 hover:bg-white/10 transition-colors duration-300 group">
            <div className="w-14 h-14 rounded-2xl bg-cyber-green/20 text-cyber-green flex items-center justify-center mb-6 shadow-[0_0_15px_rgba(0,255,136,0.2)]">
              <Activity className="w-7 h-7" />
            </div>
            <h3 className="text-xl font-bold text-white mb-3 font-display">Live WebSocket Metrics</h3>
            <p className="text-slate-400 leading-relaxed">
              Global Socket.io streams deliver immediate synchronization. Changes reflect instantaneously across all dashboards connected globally.
            </p>
          </div>

        </div>
      </section>
    </div>
  );
}

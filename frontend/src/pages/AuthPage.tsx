import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Shield, Link2, Zap, ChevronRight } from 'lucide-react';
import { LoginForm } from '../components/LoginForm';
import { SignupForm } from '../components/SignupForm';

export function AuthPage({ defaultMode = 'login' }: { defaultMode?: 'login' | 'signup' }) {
  const [tab, setTab] = useState<'login' | 'signup'>(defaultMode);

  useEffect(() => {
    setTab(defaultMode);
  }, [defaultMode]);

  return (
    <div className="min-h-[calc(100vh-64px)] flex overflow-hidden">
      {/* Left: Info Panel (Desktop only) */}
      <div className="hidden lg:flex flex-1 relative bg-slate-900/50 items-center justify-center p-12 overflow-hidden border-r border-white/5">
        <div className="absolute inset-0 z-0">
          <div className="absolute top-1/4 -left-20 w-96 h-96 bg-brand-600/10 rounded-full blur-[100px] animate-pulse" />
          <div className="absolute bottom-1/4 -right-20 w-96 h-96 bg-cyber-teal/10 rounded-full blur-[100px] animate-pulse" />
        </div>
        
        <div className="relative z-10 max-w-lg">
          <motion.div 
            initial={{ opacity: 0, x: -30 }} 
            animate={{ opacity: 1, x: 0 }}
            className="space-y-8"
          >
            <div className="space-y-4">
              <h2 className="text-4xl font-display font-extrabold text-white leading-tight">
                Secure the future of <br/>
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-400 to-cyber-teal">Digital Democracy.</span>
              </h2>
              <p className="text-slate-400 text-lg leading-relaxed">
                Experience a voting mechanism designed for the modern age. Full transparency, irrefutable proof, and absolute privacy.
              </p>
            </div>

            <div className="space-y-6">
              {[
                { icon: Shield, title: 'Cryptographic Integrity', desc: 'Every ballot is signed and sealed on the Ethereum network.' },
                { icon: Link2, title: 'Public Auditability', desc: 'Verify the count in real-time without compromising voter secrecy.' },
                { icon: Zap, title: 'Instant Consensus', desc: 'No more waiting days for results. Finality in seconds.' }
              ].map((item, i) => (
                <div key={i} className="flex gap-4 group">
                  <div className="w-12 h-12 shrink-0 rounded-xl bg-white/5 flex items-center justify-center border border-white/10 group-hover:border-brand-500/50 transition-colors">
                    <item.icon className="w-6 h-6 text-brand-400" />
                  </div>
                  <div>
                    <h4 className="text-white font-semibold mb-1 uppercase tracking-wider text-xs">{item.title}</h4>
                    <p className="text-slate-400 text-sm">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>

      {/* Right: Form Area */}
      <div className="flex-1 flex flex-col items-center justify-center p-6 lg:p-12 relative">
        <div className="w-full max-w-md">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }} 
            animate={{ opacity: 1, scale: 1 }}
            className="card-glass p-8 relative overflow-hidden"
          >
            {/* Header */}
            <div className="text-center mb-10">
              <div className="inline-flex p-3 bg-brand-500/10 rounded-2xl border border-brand-500/20 mb-4">
                <Shield className="w-6 h-6 text-brand-400" />
              </div>
              <h1 className="text-2xl font-display font-bold text-white mb-2">
                {tab === 'login' ? 'Welcome Back' : 'Create Voter Identity'}
              </h1>
              <p className="text-slate-400 text-sm">
                {tab === 'login' 
                  ? 'Access your decentralized voting dashboard.' 
                  : 'Register your secure ID on the global registry.'}
              </p>
            </div>

            {/* Tabs */}
            <div className="flex bg-slate-900/50 rounded-xl p-1 mb-8 border border-white/5">
              {(['login', 'signup'] as const).map(t => (
                <button 
                  key={t} 
                  onClick={() => setTab(t)}
                  className={`flex-1 py-2.5 rounded-lg text-sm font-semibold transition-all duration-300 ${
                    tab === t 
                      ? 'bg-brand-600 text-white shadow-lg glow-brand' 
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {t === 'login' ? 'Sign In' : 'Registry'}
                </button>
              ))}
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={tab}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
                {tab === 'login' ? (
                  <LoginForm />
                ) : (
                  <SignupForm onSuccess={() => setTab('login')} />
                )}
              </motion.div>
            </AnimatePresence>
          </motion.div>

          <p className="text-center text-xs text-slate-600 mt-8 leading-relaxed">
            By proceeding, you acknowledge that all interactions are governed by the distributed smart contract logic and are immutable on-chain.
          </p>
        </div>
      </div>
    </div>
  );
}

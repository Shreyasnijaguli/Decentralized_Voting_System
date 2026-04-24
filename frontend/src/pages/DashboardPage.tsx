import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Vote, BarChart3, Settings, LogOut, Shield, CheckCircle, AlertTriangle } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { CandidateCard } from '../components/CandidateCard';
import { LiveDashboard } from '../components/LiveDashboard';
import { CandidatePortal } from '../components/AdminPanel';
import api from '../lib/api';
import toast from 'react-hot-toast';

type Tab = 'vote' | 'dashboard' | 'portal';

interface Candidate {
  id: number; name: string; party: string; description: string; area: string; image: string;
}

export function DashboardPage() {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState<Tab>('vote');
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [loading, setLoading] = useState(true);
  const [hasVotedLocal, setHasVotedLocal] = useState(user?.hasVoted ?? false);

  const fetchCandidates = useCallback(async () => {
    try {
      const { data } = await api.get('/api/candidates');
      setCandidates(data);
    } catch (err: any) {
      toast.error('Failed to load candidates');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchCandidates(); }, [fetchCandidates]);

  const tabs = [
    { id: 'vote' as Tab, label: 'Cast Vote', icon: Vote },
    { id: 'dashboard' as Tab, label: 'Live Results', icon: BarChart3 },
    { id: 'portal' as Tab, label: 'Candidate Portal', icon: Settings },
  ];


  return (
    <div className="flex-1 flex flex-col">
      {/* Fixed background blobs */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none -z-10">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-brand-800/15 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-80 h-80 bg-cyan-900/10 rounded-full blur-3xl" />
      </div>

      {/* Disclaimer Banner */}
      <div className="bg-amber-900/40 border-b border-amber-700/30 px-4 py-2 text-center text-xs text-amber-300 flex items-center justify-center gap-2">
        <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0" />
        This is a prototype decentralized voting system. Votes are permanent and immutable on the Ethereum blockchain.
      </div>

      {/* Tab Bar - Now sticky below the global Navbar */}
      <div className="sticky top-16 z-30 bg-slate-950/70 backdrop-blur-lg border-b border-white/5">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex gap-1 overflow-x-auto">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button key={id} onClick={() => setActiveTab(id)}
              className={`flex items-center gap-2 px-4 py-3.5 text-sm font-medium whitespace-nowrap border-b-2 transition-all duration-200 ${activeTab === id ? 'border-brand-500 text-brand-400' : 'border-transparent text-slate-500 hover:text-slate-300'}`}>
              <Icon className="w-4 h-4" />
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 py-8">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
        >
          {activeTab === 'vote' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-2xl font-bold text-white">
                    {hasVotedLocal || user?.hasVoted ? '✅ Your Vote is Recorded' : '🗳 Cast Your Vote'}
                  </h2>
                  <p className="text-slate-400 text-sm mt-1">
                    {hasVotedLocal || user?.hasVoted
                      ? 'Thank you for participating. Your vote has been permanently recorded on the blockchain.'
                      : 'Select a candidate carefully. Your vote is final and cannot be changed.'}
                  </p>
                </div>
                {user?.hasVoted || hasVotedLocal ? (
                  <span className="inline-flex items-center gap-1.5 text-xs text-cyber-green bg-cyber-green/10 border border-cyber-green/20 px-4 py-2 rounded-full font-bold uppercase tracking-wider">
                    <CheckCircle className="w-4 h-4" /> Verified on Ledger
                  </span>
                ) : null}
              </div>

              {loading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {[1, 2, 3].map(i => (
                    <div key={i} className="card-glass p-6 h-48 animate-pulse">
                      <div className="flex gap-4 mb-4">
                        <div className="w-14 h-14 bg-white/10 rounded-2xl" />
                        <div className="flex-1 space-y-2 pt-1">
                          <div className="h-4 bg-white/10 rounded w-3/4" />
                          <div className="h-3 bg-white/5 rounded w-1/2" />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <div className="h-3 bg-white/5 rounded" />
                        <div className="h-3 bg-white/5 rounded w-5/6" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : candidates.length === 0 ? (
                <div className="card-glass p-12 text-center">
                  <Settings className="w-10 h-10 text-slate-600 mx-auto mb-3" />
                  <p className="text-slate-400">No candidates available. Visit the Admin tab to add some.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {candidates.map(c => (
                    <CandidateCard
                      key={c.id}
                      candidate={c}
                      onVoted={() => setHasVotedLocal(true)}
                    />
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'dashboard' && <LiveDashboard />}
          {activeTab === 'portal' && <CandidatePortal />}

        </motion.div>
      </main>
    </div>
  );
}

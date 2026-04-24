import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, CheckCircle, Loader2, ExternalLink } from 'lucide-react';
import api from '../lib/api';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';

interface Candidate {
  id: number;
  name: string;
  party: string;
  description: string;
  area: string;
  image: string;
}


interface Props {
  candidate: Candidate;
  onVoted: () => void;
}

export function CandidateCard({ candidate, onVoted }: Props) {
  const { user, setHasVoted } = useAuth();
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [txHash, setTxHash] = useState('');
  const [done, setDone] = useState(false);

  const handleVote = async () => {
    setLoading(true);
    try {
      const { data } = await api.post('/api/vote', { candidateId: candidate.id });
      setTxHash(data.txHash || '');
      setDone(true);
      setHasVoted();
      onVoted();
      toast.success('Vote recorded on-chain! 🎉');
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Vote failed');
      setShowConfirm(false);
    } finally {
      setLoading(false);
    }
  };

  const initials = candidate.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  const colors = ['from-violet-500 to-indigo-600', 'from-cyan-500 to-teal-600', 'from-pink-500 to-rose-600', 'from-amber-500 to-orange-600', 'from-emerald-500 to-green-600'];
  const colorClass = colors[candidate.id % colors.length];

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        whileHover={{ y: -4, scale: 1.01 }}
        transition={{ duration: 0.25 }}
        className="card-glass p-6 flex flex-col gap-4 group relative overflow-hidden"
      >
        {/* Subtle glow on hover */}
        <div className="absolute inset-0 bg-gradient-to-br from-brand-600/0 to-brand-400/0 group-hover:from-brand-600/5 group-hover:to-cyan-400/5 transition-all duration-500 rounded-2xl" />

        <div className="flex items-center gap-4">
          <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${colorClass} flex items-center justify-center text-white font-bold text-xl shadow-lg flex-shrink-0`}>
            {candidate.image ? (
              <img src={candidate.image} alt={candidate.name} className="w-full h-full object-cover rounded-2xl" />
            ) : initials}
          </div>
          <div>
            <h3 className="font-display font-bold text-lg text-white">{candidate.name}</h3>
            <div className="flex gap-2 mt-1">
              <span className="badge bg-brand-900/60 text-brand-300 border border-brand-700/50">
                {candidate.party}
              </span>
              <span className="badge bg-slate-800/60 text-slate-400 border border-slate-700/50 text-[10px]">
                {candidate.area}
              </span>
            </div>
          </div>

        </div>

        <p className="text-slate-400 text-sm leading-relaxed flex-1">
          {candidate.description || 'No manifesto provided.'}
        </p>

        {!user?.hasVoted && (
          <button
            onClick={() => setShowConfirm(true)}
            className="btn-primary w-full text-center"
          >
            Cast My Vote
          </button>
        )}

        {user?.hasVoted && (
          <div className="flex items-center gap-2 text-sm text-slate-500 justify-center py-2">
            <CheckCircle className="w-4 h-4 text-cyber-green" />
            You have voted
          </div>
        )}
      </motion.div>

      {/* Confirmation Modal */}
      <AnimatePresence>
        {showConfirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm px-4"
          >
            <motion.div
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.85, opacity: 0 }}
              className="card-glass p-8 max-w-md w-full space-y-5"
            >
              {done ? (
                <div className="text-center space-y-4">
                  <CheckCircle className="w-16 h-16 text-cyber-green mx-auto" />
                  <h3 className="font-display text-2xl font-bold text-white">Vote Recorded!</h3>
                  <p className="text-slate-400 text-sm">Your vote has been permanently recorded on the Ethereum blockchain.</p>
                  {txHash && (
                    <div className="bg-black/30 rounded-lg p-3 text-xs font-mono text-cyber-teal break-all flex items-start gap-2">
                      <ExternalLink className="w-3 h-3 mt-0.5 flex-shrink-0" />
                      {txHash}
                    </div>
                  )}
                  <button onClick={() => setShowConfirm(false)} className="btn-primary w-full">
                    Close
                  </button>
                </div>
              ) : (
                <>
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-amber-500/20 rounded-xl">
                      <AlertTriangle className="w-6 h-6 text-amber-400" />
                    </div>
                    <h3 className="font-display text-xl font-bold text-white">Confirm Your Vote</h3>
                  </div>

                  <div className="bg-white/5 rounded-xl p-4 flex items-center gap-3 border border-white/10">
                    <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${colorClass} flex items-center justify-center text-white font-bold flex-shrink-0`}>
                      {initials}
                    </div>
                    <div>
                      <p className="font-semibold text-white">{candidate.name}</p>
                      <p className="text-sm text-slate-400">{candidate.party}</p>
                    </div>
                  </div>

                  <div className="bg-amber-900/20 border border-amber-700/40 rounded-xl p-4 text-sm text-amber-200 space-y-1">
                    <p className="font-semibold flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4" /> This action is irreversible
                    </p>
                    <p className="text-amber-300/70">Your vote is permanent, immutable, and recorded on the blockchain. You cannot change it after confirmation.</p>
                  </div>

                  <div className="flex gap-3">
                    <button
                      onClick={() => setShowConfirm(false)}
                      disabled={loading}
                      className="btn-ghost flex-1"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleVote}
                      disabled={loading}
                      className="btn-primary flex-1 flex items-center justify-center gap-2"
                    >
                      {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />}
                      Confirm Vote
                    </button>
                  </div>
                </>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

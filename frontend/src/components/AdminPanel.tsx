import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Trash2, Play, Pause, Loader2, Check, ShieldCheck } from 'lucide-react';

import api from '../lib/api';
import toast from 'react-hot-toast';
import { useAuth } from '../contexts/AuthContext';

interface Candidate { id: number; name: string; party: string; description: string; area: string; image: string; isApproved: boolean; }

export function CandidatePortal() {
  const { user } = useAuth();
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [pending, setPending] = useState<Candidate[]>([]);
  const [loading, setLoading] = useState(false);
  const [frozen, setFrozen] = useState(false);
  const [form, setForm] = useState({ name: '', party: '', area: '', description: '', image: '' });

  const fetchCandidates = async () => {
    try {
      const [{ data: approved }, { data: pendingReqs }] = await Promise.all([
        api.get('/api/candidates'),
        api.get('/api/candidates/pending')
      ]);
      setCandidates(approved);
      setPending(pendingReqs);
    } catch { toast.error('Failed to fetch candidates'); }
  };

  React.useEffect(() => { fetchCandidates(); }, []);

  const addCandidate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.image) {
      toast.error('Candidate photo is compulsory!');
      return;
    }
    setLoading(true);
    try {
      await api.post('/api/candidates', form);
      setForm({ name: '', party: '', area: '', description: '', image: '' });
      toast.success('Candidate proposal submitted! Waiting for approval.');
      fetchCandidates();
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Failed');
    } finally { setLoading(false); }
  };

  const approveCandidate = async (id: number) => {
    try {
      await api.patch(`/api/candidates/${id}/approve`);
      toast.success('Candidate approved!');
      fetchCandidates();
    } catch { toast.error('Failed to approve'); }
  };

  const removeCandidate = async (id: number) => {
    if (!confirm('Remove this candidate?')) return;
    try {
      await api.delete(`/api/candidates/${id}`);
      toast.success('Candidate removed.');
      fetchCandidates();
    } catch { toast.error('Failed to remove'); }
  };

  const toggleFreeze = async () => {
    try {
      await api.post('/api/admin/freeze', { freeze: !frozen });
      setFrozen(!frozen);
      toast.success(frozen ? 'Voting resumed.' : 'Voting frozen.');
    } catch { toast.error('Failed'); }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        toast.error('Image size should be less than 2MB');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setForm({ ...form, image: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-white">Candidate Portal</h2>
          <p className="text-slate-400 text-sm">Submit and manage election candidacies</p>
        </div>
        {user?.role === 'admin' && (
          <button
            onClick={toggleFreeze}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm transition-all duration-200 ${frozen ? 'bg-cyber-green/20 text-cyber-green border border-cyber-green/40 hover:bg-cyber-green/30' : 'bg-rose-600/20 text-rose-400 border border-rose-600/40 hover:bg-rose-600/30'}`}
          >
            {frozen ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
            {frozen ? 'Resume Voting' : 'Freeze Voting'}
          </button>
        )}
      </div>


      {/* Add Candidate */}
      <div className="card-glass p-6 space-y-4">
        <h3 className="font-semibold text-white flex items-center gap-2">
          <Plus className="w-4 h-4 text-brand-400" /> Propose Candidate
        </h3>
        <form onSubmit={addCandidate} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-4">
            <input className="input-field" placeholder="Full Name" value={form.name} onChange={e => setForm({...form, name: e.target.value})} required />
            <input className="input-field" placeholder="Party / Affiliation" value={form.party} onChange={e => setForm({...form, party: e.target.value})} required />
            <input className="input-field" placeholder="Election Area / Constituency" value={form.area} onChange={e => setForm({...form, area: e.target.value})} required />
          </div>
          
          <div className="flex flex-col items-center justify-center border-2 border-dashed border-brand-500/30 rounded-2xl p-4 bg-brand-900/10 hover:bg-brand-900/20 transition-all group">
            {form.image ? (
              <div className="relative w-full aspect-square max-h-40 rounded-xl overflow-hidden">
                <img src={form.image} alt="Preview" className="w-full h-full object-cover" />
                <button 
                  type="button"
                  onClick={() => setForm({ ...form, image: '' })}
                  className="absolute top-2 right-2 p-1 bg-rose-600 rounded-full text-white shadow-lg"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            ) : (
              <label className="cursor-pointer flex flex-col items-center gap-2 py-4">
                <div className="w-12 h-12 rounded-full bg-brand-500/20 flex items-center justify-center text-brand-400 group-hover:scale-110 transition-transform">
                  <Plus className="w-6 h-6" />
                </div>
                <span className="text-sm text-slate-400">Upload Candidate Photo *</span>
                <span className="text-[10px] text-slate-500">(Max 2MB, JPG/PNG)</span>
                <input type="file" className="hidden" accept="image/*" onChange={handleImageChange} required />
              </label>
            )}
          </div>

          <textarea 
            className="input-field sm:col-span-2 min-h-[100px]" 
            placeholder="Manifesto / Description" 
            value={form.description} 
            onChange={e => setForm({...form, description: e.target.value})} 
          />
          
          <button type="submit" disabled={loading} className="btn-primary sm:col-span-2 flex items-center justify-center gap-2">
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
            Submit Proposal
          </button>
        </form>
      </div>


      {/* Pending Approval */}
      {pending.length > 0 && (
        <div className="card-glass p-6 border-brand-500/30">
          <h3 className="font-semibold text-brand-400 mb-4 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4" /> Pending Approval ({pending.length})
          </h3>
          <div className="space-y-3">
            {pending.map(c => (
              <motion.div key={c.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                className="flex items-center gap-4 p-4 bg-brand-900/20 rounded-xl border border-brand-500/20"
              >
                <div className="flex-1">
                  <p className="font-semibold text-white">{c.name}</p>
                  <p className="text-sm text-brand-300">{c.party} • <span className="text-slate-400">{c.area}</span></p>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => approveCandidate(c.id)}
                    className="p-2 rounded-lg bg-cyber-green/10 text-cyber-green hover:bg-cyber-green/20 transition-all border border-cyber-green/20">
                    <Check className="w-4 h-4" />
                  </button>
                  <button onClick={() => removeCandidate(c.id)}
                    className="p-2 rounded-lg bg-rose-600/10 text-rose-400 hover:bg-rose-600/20 transition-all border border-rose-600/20">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* Candidate List */}
      <div className="card-glass p-6">
        <h3 className="font-semibold text-white mb-4">Approved Candidates ({candidates.length})</h3>
        {candidates.length === 0 ? (
          <p className="text-slate-500 text-center py-6">No candidates yet.</p>
        ) : (
          <div className="space-y-3">
            {candidates.map(c => (
              <motion.div key={c.id} layout
                className="flex items-center gap-4 p-4 bg-white/5 rounded-xl border border-white/5 hover:border-white/10 transition-colors"
              >
                <div className="flex-1">
                  <p className="font-semibold text-white">{c.name}</p>
                  <p className="text-sm text-slate-400">{c.party} • {c.area}</p>
                </div>
                <button onClick={() => removeCandidate(c.id)}
                  className="p-2 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-900/20 transition-all">
                  <Trash2 className="w-4 h-4" />
                </button>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}


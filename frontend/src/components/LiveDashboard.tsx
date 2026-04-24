import React, { useEffect, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Bar, Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS, CategoryScale, LinearScale, BarElement,
  Title, Tooltip, Legend, ArcElement
} from 'chart.js';
import { Users, TrendingUp, Award, Zap } from 'lucide-react';
import api from '../lib/api';
import { io, Socket } from 'socket.io-client';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement);

interface CandidateStat {
  id: number;
  name: string;
  party: string;
  votes: number;
  image: string;
}

interface Stats {
  candidates: CandidateStat[];
  totalVotes: number;
}

const CHART_COLORS = [
  'rgba(99,102,241,0.85)',
  'rgba(15,240,252,0.85)',
  'rgba(0,255,136,0.85)',
  'rgba(240,171,252,0.85)',
  'rgba(251,191,36,0.85)',
];

export function LiveDashboard() {
  const [stats, setStats] = useState<Stats>({ candidates: [], totalVotes: 0 });
  const [loading, setLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);
  const [pulse, setPulse] = useState(false);

  const fetchStats = useCallback(async () => {
    try {
      const { data } = await api.get('/api/stats');
      setStats(data);
      setLastUpdate(new Date());
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();

    const socket: Socket = io(import.meta.env.VITE_API_URL || 'http://localhost:5000');
    socket.on('vote_update', (data: Stats) => {
      setStats(data);
      setLastUpdate(new Date());
      setPulse(true);
      setTimeout(() => setPulse(false), 1000);
    });

    return () => { socket.disconnect(); };
  }, [fetchStats]);

  const leader = stats.candidates.reduce((best, c) => c.votes > (best?.votes ?? -1) ? c : best, stats.candidates[0]);

  const barData = {
    labels: stats.candidates.map(c => c.name),
    datasets: [{
      label: 'Votes',
      data: stats.candidates.map(c => c.votes),
      backgroundColor: CHART_COLORS,
      borderColor: CHART_COLORS.map(c => c.replace('0.85', '1')),
      borderWidth: 1,
      borderRadius: 8,
    }]
  };

  const doughnutData = {
    labels: stats.candidates.map(c => `${c.name} (${c.party})`),
    datasets: [{
      data: stats.candidates.map(c => c.votes || 0),
      backgroundColor: CHART_COLORS,
      borderColor: '#0f172a',
      borderWidth: 3,
    }]
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#1e293b',
        titleColor: '#e2e8f0',
        bodyColor: '#94a3b8',
        borderColor: '#334155',
        borderWidth: 1,
      }
    },
    scales: {
      x: { ticks: { color: '#94a3b8' }, grid: { color: 'rgba(255,255,255,0.05)' } },
      y: {
        ticks: { color: '#94a3b8', stepSize: 1 },
        grid: { color: 'rgba(255,255,255,0.05)' },
        beginAtZero: true,
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="font-display text-2xl font-bold text-white">Live Results</h2>
          <p className="text-slate-400 text-sm mt-1">Updates in real-time via blockchain events</p>
        </div>
        <div className={`flex items-center gap-2 text-xs font-medium px-3 py-1.5 rounded-full border transition-all duration-300 ${pulse ? 'border-cyber-green text-cyber-green bg-cyber-green/10' : 'border-slate-700 text-slate-400'}`}>
          <span className={`w-2 h-2 rounded-full ${pulse ? 'bg-cyber-green animate-ping' : 'bg-slate-600'}`} />
          {lastUpdate ? `Updated ${lastUpdate.toLocaleTimeString()}` : 'Connecting...'}
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <motion.div whileHover={{ scale: 1.02 }} className="card-glass p-5 flex items-center gap-4">
          <div className="p-3 bg-brand-600/20 rounded-xl"><Users className="w-5 h-5 text-brand-400" /></div>
          <div>
            <p className="text-slate-400 text-xs font-medium uppercase tracking-wider">Total Votes</p>
            <p className="text-3xl font-display font-bold text-white">{stats.totalVotes}</p>
          </div>
        </motion.div>
        <motion.div whileHover={{ scale: 1.02 }} className="card-glass p-5 flex items-center gap-4">
          <div className="p-3 bg-cyber-teal/10 rounded-xl"><TrendingUp className="w-5 h-5 text-cyber-teal" /></div>
          <div>
            <p className="text-slate-400 text-xs font-medium uppercase tracking-wider">Candidates</p>
            <p className="text-3xl font-display font-bold text-white">{stats.candidates.length}</p>
          </div>
        </motion.div>
        <motion.div whileHover={{ scale: 1.02 }} className="card-glass p-5 flex items-center gap-4">
          <div className="p-3 bg-amber-500/10 rounded-xl"><Award className="w-5 h-5 text-amber-400" /></div>
          <div>
            <p className="text-slate-400 text-xs font-medium uppercase tracking-wider">Leading</p>
            <p className="text-lg font-display font-bold text-white truncate">{leader?.name || '—'}</p>
          </div>
        </motion.div>
      </div>

      {/* Charts */}
      {loading ? (
        <div className="card-glass p-12 flex items-center justify-center">
          <Zap className="w-6 h-6 text-brand-400 animate-pulse mr-2" />
          <span className="text-slate-400">Loading chain data…</span>
        </div>
      ) : stats.candidates.length === 0 ? (
        <div className="card-glass p-12 text-center text-slate-500">No candidates found. Add some via Admin panel.</div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          <div className="card-glass p-6 lg:col-span-3">
            <h3 className="text-sm font-semibold text-slate-300 mb-4">Votes by Candidate</h3>
            <Bar data={barData} options={chartOptions as any} />
          </div>
          <div className="card-glass p-6 lg:col-span-2 flex flex-col">
            <h3 className="text-sm font-semibold text-slate-300 mb-4">Vote Share</h3>
            {stats.totalVotes > 0 ? (
              <Doughnut data={doughnutData} options={{ responsive: true, plugins: { legend: { display: true, position: 'bottom', labels: { color: '#94a3b8', boxWidth: 12 } }, tooltip: { backgroundColor: '#1e293b', titleColor: '#e2e8f0', bodyColor: '#94a3b8' } } }} />
            ) : (
              <div className="flex-1 flex items-center justify-center text-slate-500 text-sm">No votes yet.</div>
            )}
          </div>
        </div>
      )}

      {/* Per-Candidate Breakdown */}
      {stats.candidates.length > 0 && (
        <div className="card-glass p-6 space-y-3">
          <h3 className="text-sm font-semibold text-slate-300 mb-2">Candidate Breakdown</h3>
          {stats.candidates.map((c, i) => {
            const pct = stats.totalVotes > 0 ? Math.round((c.votes / stats.totalVotes) * 100) : 0;
            return (
              <div key={c.id} className="space-y-1">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-300 font-medium">{c.name} <span className="text-slate-500">· {c.party}</span></span>
                  <span className="text-slate-400">{c.votes} votes ({pct}%)</span>
                </div>
                <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${pct}%` }}
                    transition={{ duration: 0.8, ease: 'easeOut' }}
                    className="h-full rounded-full"
                    style={{ backgroundColor: CHART_COLORS[i % CHART_COLORS.length] }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

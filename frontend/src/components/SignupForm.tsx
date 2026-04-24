import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, Lock, User, Eye, EyeOff, ArrowRight, ShieldCheck, Loader2 } from 'lucide-react';
import api from '../lib/api';
import toast from 'react-hot-toast';

interface Props {
  onSuccess: () => void;
}

type Step = 'form' | 'otp';

export function SignupForm({ onSuccess }: Props) {
  const [step, setStep] = useState<Step>('form');
  const [loading, setLoading] = useState(false);
  const [showPw, setShowPw] = useState(false);
  const [form, setForm] = useState({ loginId: '', email: '', password: '' });
  const [otp, setOtp] = useState('');
  const [cooldown, setCooldown] = useState(0);

  React.useEffect(() => {
    if (cooldown > 0) {
      const timer = setTimeout(() => setCooldown(cooldown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [cooldown]);

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/api/auth/send-otp', form);
      toast.success('OTP sent! Please check your Gmail.');
      setStep('otp');
      setCooldown(60);
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Failed to send OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    if (cooldown > 0) return;
    setLoading(true);
    try {
      await api.post('/api/auth/resend-otp', { email: form.email, type: 'signup' });
      toast.success('A new OTP has been sent.');
      setCooldown(60);
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Failed to resend OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/api/auth/verify-otp', { email: form.email, code: otp });
      toast.success('Account verified! Please log in.');
      onSuccess();
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Invalid OTP');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence mode="wait">
      {step === 'form' ? (
        <motion.form
          key="signup-form"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          onSubmit={handleSendOtp}
          className="space-y-4"
        >
          <div className="relative">
            <User className="absolute left-3 top-3.5 w-4 h-4 text-slate-400" />
            <input
              className="input-field pl-10"
              placeholder="Login ID (min 4 chars)"
              value={form.loginId}
              onChange={e => setForm({ ...form, loginId: e.target.value })}
              required minLength={4}
            />
          </div>
          <div className="relative">
            <Mail className="absolute left-3 top-3.5 w-4 h-4 text-slate-400" />
            <input
              type="email"
              className="input-field pl-10"
              placeholder="Email address"
              value={form.email}
              onChange={e => setForm({ ...form, email: e.target.value })}
              required
            />
          </div>
          <div className="relative">
            <Lock className="absolute left-3 top-3.5 w-4 h-4 text-slate-400" />
            <input
              type={showPw ? 'text' : 'password'}
              className="input-field pl-10 pr-10"
              placeholder="Password (min 8 chars)"
              value={form.password}
              onChange={e => setForm({ ...form, password: e.target.value })}
              required minLength={8}
            />
            <button type="button" onClick={() => setShowPw(!showPw)}
              className="absolute right-3 top-3.5 text-slate-400 hover:text-slate-200">
              {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          <button type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2">
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ArrowRight className="w-4 h-4" />}
            Register & Send OTP
          </button>
        </motion.form>
      ) : (
        <motion.form
          key="otp-form"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          onSubmit={handleVerifyOtp}
          className="space-y-4"
        >
          <div className="p-4 bg-brand-900/40 border border-brand-500/30 rounded-xl text-center">
            <ShieldCheck className="w-8 h-8 text-cyber-green mx-auto mb-2" />
            <p className="text-sm text-slate-300">
              Verification code sent to<br/>
              <strong className="text-white">{form.email}</strong>
            </p>
          </div>

          <input
            className="input-field text-center text-3xl tracking-[0.5em] font-mono font-bold py-4"
            placeholder="000000"
            value={otp}
            onChange={e => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
            maxLength={6}
            required
          />
          
          <button type="submit" disabled={loading || otp.length < 6} className="btn-primary w-full flex items-center justify-center gap-2">
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ShieldCheck className="w-4 h-4" />}
            Verify Account
          </button>

          <div className="flex flex-col gap-2 pt-2">
            <button
              type="button"
              onClick={handleResendOtp}
              disabled={loading || cooldown > 0}
              className="text-sm text-brand-400 hover:text-brand-300 transition-colors disabled:text-slate-500"
            >
              {cooldown > 0 ? `Resend OTP in ${cooldown}s` : 'Resend OTP'}
            </button>
            <button type="button" onClick={() => setStep('form')}
              className="text-sm text-slate-400 hover:text-white transition-colors">
              ← Change Details
            </button>
          </div>
        </motion.form>
      )}
    </AnimatePresence>
  );
}


import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, Lock, ShieldCheck, ArrowRight, Loader2, KeyRound, Eye, EyeOff } from 'lucide-react';
import api from '../lib/api';
import toast from 'react-hot-toast';

interface Props {
  onBack: () => void;
}

type Step = 'email' | 'otp' | 'reset';

export function ForgotPasswordForm({ onBack }: Props) {
  const [step, setStep] = useState<Step>('email');
  const [loading, setLoading] = useState(false);
  const [showPw, setShowPw] = useState(false);
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [cooldown, setCooldown] = useState(0);

  React.useEffect(() => {
    if (cooldown > 0) {
      const timer = setTimeout(() => setCooldown(cooldown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [cooldown]);

  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/api/auth/forgot-password', { email });
      toast.success('If your account exists, an OTP has been sent.');
      setStep('otp');
      setCooldown(60);
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Request failed');
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    if (cooldown > 0) return;
    setLoading(true);
    try {
      await api.post('/api/auth/resend-otp', { email, type: 'reset' });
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
    setStep('reset');
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/api/auth/reset-password', { email, code: otp, newPassword });
      toast.success('Password updated successfully!');
      onBack();
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Reset failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence mode="wait">
      {step === 'email' && (
        <motion.form
          key="email-step"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          onSubmit={handleRequestOtp}
          className="space-y-4"
        >
          <div className="text-center mb-6">
            <KeyRound className="w-12 h-12 text-brand-500 mx-auto mb-2" />
            <h2 className="text-xl font-bold text-white">Reset Password</h2>
            <p className="text-sm text-slate-400">Enter your email to receive a code</p>
          </div>
          <div className="relative">
            <Mail className="absolute left-3 top-3.5 w-4 h-4 text-slate-400" />
            <input
              type="email"
              className="input-field pl-10"
              placeholder="Email address"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
            />
          </div>
          <button type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2">
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ArrowRight className="w-4 h-4" />}
            Send Reset Code
          </button>
          <button type="button" onClick={onBack} className="text-sm text-slate-400 hover:text-white w-full text-center">
            ← Back to Login
          </button>
        </motion.form>
      )}

      {step === 'otp' && (
        <motion.form
          key="otp-step"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          onSubmit={handleVerifyOtp}
          className="space-y-4"
        >
          <div className="p-4 bg-brand-900/40 border border-brand-500/30 rounded-xl text-center">
            <ShieldCheck className="w-8 h-8 text-cyber-green mx-auto mb-2" />
            <p className="text-sm text-slate-300">Enter the code sent to<br/><strong className="text-white">{email}</strong></p>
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
            Next step
          </button>
          <div className="flex flex-col gap-2 text-center">
            <button
              type="button"
              onClick={handleResendOtp}
              disabled={loading || cooldown > 0}
              className="text-sm text-brand-400 hover:text-brand-300 disabled:text-slate-500"
            >
              {cooldown > 0 ? `Resend code in ${cooldown}s` : 'Resend Code'}
            </button>
            <button type="button" onClick={() => setStep('email')} className="text-sm text-slate-400 hover:text-white">
              ← Change Email
            </button>
          </div>
        </motion.form>
      )}

      {step === 'reset' && (
        <motion.form
          key="reset-step"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          onSubmit={handleResetPassword}
          className="space-y-4"
        >
          <div className="text-center mb-6">
            <Lock className="w-12 h-12 text-cyber-green mx-auto mb-2" />
            <h2 className="text-xl font-bold text-white">New Password</h2>
            <p className="text-sm text-slate-400">Set a strong password</p>
          </div>
          <div className="relative">
            <Lock className="absolute left-3 top-3.5 w-4 h-4 text-slate-400" />
            <input
              type={showPw ? 'text' : 'password'}
              className="input-field pl-10 pr-10"
              placeholder="New Password (min 8 chars)"
              value={newPassword}
              onChange={e => setNewPassword(e.target.value)}
              required minLength={8}
            />
            <button type="button" onClick={() => setShowPw(!showPw)}
              className="absolute right-3 top-3.5 text-slate-400 hover:text-slate-200">
              {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          <button type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2">
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ShieldCheck className="w-4 h-4" />}
            Update Password
          </button>
        </motion.form>
      )}
    </AnimatePresence>
  );
}

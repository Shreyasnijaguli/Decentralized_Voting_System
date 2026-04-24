import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, Lock, Eye, EyeOff, LogIn, Loader2, ShieldCheck } from 'lucide-react';
import api from '../lib/api';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';
import { ForgotPasswordForm } from './ForgotPasswordForm';


export function LoginForm() {
  const { login } = useAuth();
  const [loading, setLoading] = useState(false);
  const [showPw, setShowPw] = useState(false);
  const [step, setStep] = useState<'creds' | 'otp' | 'forgot'>('creds');
  const [form, setForm] = useState({ email: '', password: '' });
  const [otp, setOtp] = useState('');
  const [cooldown, setCooldown] = useState(0);

  React.useEffect(() => {
    if (cooldown > 0) {
      const timer = setTimeout(() => setCooldown(cooldown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [cooldown]);

  const handleLoginRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post('/api/auth/login', form);
      if (data.requiresOTP) {
        setStep('otp');
        toast.success('OTP sent to your email!');
        setCooldown(60);
      }
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    if (cooldown > 0) return;
    setLoading(true);
    try {
      await api.post('/api/auth/resend-otp', { email: form.email, type: 'login' });
      toast.success('A new OTP has been sent.');
      setCooldown(60);
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Failed to resend OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleLoginVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post('/api/auth/login-verify', { email: form.email, code: otp });
      login({ token: data.token, loginId: data.loginId, hasVoted: data.hasVoted, userId: data.userId });
      toast.success(`Welcome back, ${data.loginId}!`);
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Invalid OTP');
    } finally {
      setLoading(false);
    }
  };

  if (step === 'forgot') {
    return <ForgotPasswordForm onBack={() => setStep('creds')} />;
  }

  return (
    <AnimatePresence mode="wait">
      {step === 'creds' ? (
        <motion.form
          key="login-creds"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          onSubmit={handleLoginRequest}
          className="space-y-4"
        >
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
              placeholder="Password"
              value={form.password}
              onChange={e => setForm({ ...form, password: e.target.value })}
              required
            />
            <button type="button" onClick={() => setShowPw(!showPw)}
              className="absolute right-3 top-3.5 text-slate-400 hover:text-slate-200">
              {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          
          <div className="flex justify-end">
            <button 
              type="button" 
              onClick={() => setStep('forgot')}
              className="text-xs text-brand-400 hover:text-brand-300 transition-colors"
            >
              Forgot Password?
            </button>
          </div>

          <button type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2">
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <LogIn className="w-4 h-4" />}
            Sign In Securely
          </button>
        </motion.form>
      ) : (
        <motion.form
          key="login-otp"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          onSubmit={handleLoginVerify}
          className="space-y-4"
        >
          <div className="p-4 bg-brand-900/40 border border-brand-500/30 rounded-xl text-center">
            <ShieldCheck className="w-8 h-8 text-cyber-green mx-auto mb-2" />
            <p className="text-sm text-slate-300">
              Verification required. Enter the code sent to your email.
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
            Verify & Sign In
          </button>

          <div className="flex flex-col gap-2 pt-2 text-center">
            <button
              type="button"
              onClick={handleResendOtp}
              disabled={loading || cooldown > 0}
              className="text-sm text-brand-400 hover:text-brand-300 transition-colors disabled:text-slate-500"
            >
              {cooldown > 0 ? `Resend OTP in ${cooldown}s` : 'Resend OTP'}
            </button>
            <button type="button" onClick={() => setStep('creds')}
              className="text-sm text-slate-400 hover:text-white transition-colors">
              ← Back to Credentials
            </button>
          </div>
        </motion.form>
      )}
    </AnimatePresence>
  );
}



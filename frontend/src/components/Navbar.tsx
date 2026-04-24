import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { ShieldCheck, LogOut, LayoutDashboard, Component, Fingerprint } from 'lucide-react';

export function Navbar() {
  const { user, logout } = useAuth();
  const location = useLocation();

  const navItemClass = (path: string) => 
    `flex items-center gap-2 px-4 py-2 rounded-lg transition-all duration-200 ${
      location.pathname === path 
      ? 'bg-brand-500/20 text-brand-400 border border-brand-500/30' 
      : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
    }`;

  return (
    <nav className="sticky top-0 z-50 w-full bg-slate-950/60 backdrop-blur-xl border-b border-white/10 shadow-lg shadow-black/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="p-2 rounded-xl bg-gradient-to-br from-brand-500 to-cyber-teal/30 group-hover:glow-brand transition-all duration-300">
              <ShieldCheck className="w-5 h-5 text-white" />
            </div>
            <span className="font-display font-bold text-lg tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-white to-slate-400">
              Transparent<span className="text-brand-400">Chain</span>
            </span>
          </Link>

          {/* Nav Links */}
          <div className="hidden md:flex items-center gap-2">
            <Link to="/" className={navItemClass('/')}>
              Home
            </Link>
            <Link to="/about" className={navItemClass('/about')}>
              <Component className="w-4 h-4" /> About
            </Link>
            {user && (
              <Link to="/dashboard" className={navItemClass('/dashboard')}>
                <LayoutDashboard className="w-4 h-4" /> Dashboard
              </Link>
            )}
          </div>

          {/* Auth Button */}
          <div className="flex items-center gap-4">
            {user ? (
              <div className="flex items-center gap-4">
                <span className="hidden sm:inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-cyber-green/10 border border-cyber-green/20 text-cyber-green text-xs font-medium">
                  <Fingerprint className="w-3.5 h-3.5" /> ID: {user.loginId}
                </span>
                <button 
                  onClick={logout}
                  className="p-2 text-slate-400 hover:text-fuchsia-400 hover:bg-fuchsia-400/10 rounded-lg transition-colors"
                  title="Secure Logout"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link to="/signin" className="btn-ghost text-sm px-4 py-2">
                  Sign In
                </Link>
                <Link to="/registry" className="btn-primary flex items-center gap-2 text-sm px-5 py-2">
                  Voting Registry
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}

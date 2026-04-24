import React from 'react';
import { Network, Fingerprint, EyeOff, CheckCircle2 } from 'lucide-react';

export function AboutPage() {
  return (
    <div className="max-w-4xl mx-auto px-6 py-12">
      
      <div className="text-center mb-16">
        <h1 className="text-4xl md:text-5xl font-display font-bold text-white mb-4">
          How <span className="text-brand-400">TransparentChain</span> Works
        </h1>
        <p className="text-slate-400 text-lg max-w-2xl mx-auto">
          We leverage Zero-Knowledge principles and Ethereum smart contracts to construct the most secure digital polling mechanism available.
        </p>
      </div>

      <div className="space-y-12">
        {/* Step 1 */}
        <div className="flex flex-col md:flex-row gap-8 items-center bg-white/5 rounded-3xl p-8 border border-white/10 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-brand-500/10 rounded-full blur-[80px]" />
          <div className="w-20 h-20 shrink-0 bg-slate-900 rounded-2xl flex items-center justify-center border border-white/10 shadow-lg text-brand-400">
            <Fingerprint className="w-10 h-10" />
          </div>
          <div>
            <h3 className="text-2xl font-bold text-white mb-2 font-display">1. Secure Registration</h3>
            <p className="text-slate-400 leading-relaxed">
              When a user signs up, their identity is cryptographically hashed using a private randomly-generated salt. This creates a secure "Identity Commitment" bridging their ID to an anonymous token that can never be reversed or tied back to their email.
            </p>
          </div>
        </div>

        {/* Step 2 */}
        <div className="flex flex-col md:flex-row gap-8 items-center bg-white/5 rounded-3xl p-8 border border-white/10 relative overflow-hidden">
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-cyber-teal/10 rounded-full blur-[80px]" />
          <div className="w-20 h-20 shrink-0 bg-slate-900 rounded-2xl flex items-center justify-center border border-white/10 shadow-lg text-cyber-teal">
            <EyeOff className="w-10 h-10" />
          </div>
          <div>
            <h3 className="text-2xl font-bold text-white mb-2 font-display">2. Zero-Knowledge Execution</h3>
            <p className="text-slate-400 leading-relaxed">
              Upon accessing the ballot, users generate an offline "proof" that they have authority to vote without ever telling the ledger who they are. The payload converts the vote into a unique "Nullifier Hash"—allowing the contract to count the vote while making it mathematically impossible to duplicate.
            </p>
          </div>
        </div>

        {/* Step 3 */}
        <div className="flex flex-col md:flex-row gap-8 items-center bg-white/5 rounded-3xl p-8 border border-white/10 relative overflow-hidden">
          <div className="absolute top-1/2 right-10 w-64 h-64 bg-cyber-pink/10 rounded-full blur-[80px] -translate-y-1/2" />
          <div className="w-20 h-20 shrink-0 bg-slate-900 rounded-2xl flex items-center justify-center border border-white/10 shadow-lg text-cyber-pink">
            <Network className="w-10 h-10" />
          </div>
          <div>
            <h3 className="text-2xl font-bold text-white mb-2 font-display">3. Permanent Decentralization</h3>
            <p className="text-slate-400 leading-relaxed">
              The smart contract executing on the Sepolia Ethereum network validates the math. If correct, the Candidate's on-chain count increments permanently. It bypasses backend databases entirely for the tallying, rendering backend manipulation attempts useless.
            </p>
          </div>
        </div>
      </div>

      <div className="mt-16 text-center">
        <h3 className="text-xl font-bold text-white mb-4">Complete System Integrity</h3>
        <ul className="flex flex-col sm:flex-row justify-center gap-4 sm:gap-8 text-slate-300">
          <li className="flex items-center gap-2 justify-center"><CheckCircle2 className="w-5 h-5 text-cyber-green" /> Tamper-Proof</li>
          <li className="flex items-center gap-2 justify-center"><CheckCircle2 className="w-5 h-5 text-cyber-green" /> Anonymized UI</li>
          <li className="flex items-center gap-2 justify-center"><CheckCircle2 className="w-5 h-5 text-cyber-green" /> Real-time Node Sync</li>
        </ul>
      </div>

    </div>
  );
}

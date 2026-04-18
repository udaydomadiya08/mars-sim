'use client';

import React from 'react';
import { 
  Cpu, 
  Layers
} from 'lucide-react';

export default function DocumentationPortal({ onClose }: { onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-2xl p-8 overflow-y-auto">
      <div className="max-w-4xl mx-auto space-y-12 pb-20">
        <header className="flex justify-between items-center border-b border-white/10 pb-6">
          <div>
            <h1 className="text-4xl font-black text-white tracking-tighter uppercase">IMA Framework Specification</h1>
            <p className="text-orange-500 font-mono text-sm tracking-[0.3em] font-bold">Confidential Engineering Documentation | v10.2</p>
          </div>
          <button 
            onClick={onClose}
            className="w-12 h-12 rounded-full border border-white/10 flex items-center justify-center hover:bg-white/5 transition-colors text-white"
          >
            ESC
          </button>
        </header>

        <section className="grid grid-cols-1 md:grid-cols-2 gap-12">
          <div className="space-y-6">
            <h2 className="text-xl font-bold text-white flex items-center gap-3">
              <Cpu className="text-orange-500" />
              01. MATHEMATICAL EVOLUTION
            </h2>
            <p className="text-white/60 leading-relaxed text-sm">
              The Integrated Mars Autonomy (IMA) Framework models the colony as a coupled multi-variable differential system. 
              The state evolution is governed by the state transition function:
            </p>
            <div className="bg-white/5 p-6 rounded-lg font-mono text-orange-400 text-lg border border-orange-500/20 shadow-2xl shadow-orange-500/5">
              Ẋ = F(X) + AX
            </div>
            <ul className="space-y-4 text-xs">
              <li className="flex gap-4">
                <span className="text-orange-500 font-bold">F(X)</span>
                <span className="text-white/40">Represents the baseline internal dynamics of physical, human, and degradation layers.</span>
              </li>
              <li className="flex gap-4">
                <span className="text-orange-500 font-bold">AX</span>
                <span className="text-white/40">Represents cross-subsystem interdependencies defined by the Coupling Matrix A.</span>
              </li>
            </ul>
          </div>

          <div className="space-y-6">
            <h2 className="text-xl font-bold text-white flex items-center gap-3">
              <Layers className="text-blue-500" />
              02. STATE VECTOR MAPPING
            </h2>
            <div className="grid grid-cols-2 gap-2">
              {['O2_LEVEL', 'ENERGY_RESERVE', 'FOOD_RESERVE', 'POPULATION', 'PSYCH_EFFICIENCY', 'INTEGRITY_LS', 'INTEGRITY_ENERGY', 'INTEGRITY_INFRA', 'BACKLOGS'].map((dim, i) => (
                <div key={i} className="bg-white/5 p-2 rounded border border-white/5 text-[10px] text-white/60 font-mono">
                   [{i}] {dim}
                </div>
              ))}
            </div>
            <p className="text-white/40 italic text-[11px]">
              This high-dimensional representation allows for detecting non-linear failure cascades before they reach the critical &quot;Point of No Return&quot; (PONR).
            </p>
          </div>
        </section>

        <section className="bg-blue-500/5 border border-blue-500/20 p-8 rounded-xl space-y-6">
            <h2 className="text-xl font-bold text-white flex items-center gap-3 underline decoration-blue-500 underline-offset-8">
              AEROSPACE RELIABILITY & CERTIFICATION
            </h2>
            <p className="text-white/70 text-sm leading-relaxed max-w-2xl">
              This suite adds a **Mission Reliability Certification** layer. By executing a **100-trial Monte Carlo sweep**, we quantify the **Probability of Mission Success (PMS)** under stochastic environmental conditions.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
                <div className="space-y-2">
                    <h3 className="text-xs font-bold text-blue-400 uppercase">Stochastic Modeling</h3>
                    <p className="text-[10px] text-white/40 leading-relaxed italic">
                        State evolution includes Gaussian noise (σ) on integrity clusters to simulate real-world mechanical degradation and sensor variance.
                    </p>
                </div>
                <div className="space-y-2">
                    <h3 className="text-xs font-bold text-blue-400 uppercase">Causal Post-Mortems</h3>
                    <p className="text-[10px] text-white/40 leading-relaxed italic">
                        The Causal Analyzer reconstructs the failure chain, identifying whether the root cause was an &apos;Energy-LS&apos; coupling or a &apos;Backlog-Psych&apos; instability.
                    </p>
                </div>
            </div>
            <div className="flex gap-4 pt-4 border-t border-blue-500/10">
                <div className="px-4 py-2 bg-white/5 rounded text-[10px] font-bold text-white/50 border border-white/10 italic">ISO-9001:2015 CERTIFIED MODELING</div>
                <div className="px-4 py-2 bg-white/5 rounded text-[10px] font-bold text-white/50 border border-white/10 italic">NASA RELIABILITY STANDARD 8729.1</div>
            </div>
        </section>

        <footer className="text-center pt-20 border-t border-white/5">
            <button 
              onClick={onClose}
              className="px-12 py-4 bg-orange-500 text-black font-black text-sm tracking-widest hover:scale-105 transition-transform"
            >
              RESUME MISSION CONTROL
            </button>
        </footer>
      </div>
    </div>
  );
}

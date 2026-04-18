'use client';

import React from 'react';
import { ArrowRight, Move, Sun, ShieldCheck, Activity, Globe, Zap, Users } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface Dependency {
    from: string;
    to: string;
    description: string;
    icon: any;
    color: string;
}

const DEPENDENCIES: Dependency[] = [
    { from: 'Radiation', to: 'Crew Health', description: 'Stochastic dose accumulation reduces biological longevity.', icon: ShieldCheck, color: 'text-red-400' },
    { from: 'Solar Flux', to: 'Energy Reserve', description: 'Photovoltaic efficiency scales with solar constant.', icon: Sun, color: 'text-amber-400' },
    { from: 'Solar Flux', to: 'Terraforming', description: 'Atmospheric pressure requires high solar irradiance.', icon: Globe, color: 'text-amber-400' },
    { from: 'Gravity', to: 'Infrastructure', description: 'Structural integrity scales with universal G-constant.', icon: Move, color: 'text-purple-400' },
    { from: 'Entropy', to: 'System Decay', description: 'Zero-entropy locks variable integrity across all nodes.', icon: Activity, color: 'text-cyan-400' },
    { from: 'Science', to: 'Upgrades', description: 'Knowledge conversion into hardware resilience.', icon: Zap, color: 'text-emerald-400' }
];

export default function CausalAnalyzer({ isOmega }: { isOmega: boolean }) {
    return (
        <div className={cn(
            "p-12 rounded-[56px] border space-y-12 animate-in fade-in slide-in-from-bottom-8 duration-700",
            isOmega ? "bg-white/95 border-amber-500/20 shadow-2xl shadow-amber-500/10" : "bg-black/95 border-white/10 shadow-2xl shadow-white/5"
        )}>
            <header className="space-y-4 border-b border-current/5 pb-8">
                <h2 className={cn("text-[10px] font-black uppercase tracking-[0.5em]", isOmega ? "text-amber-600" : "text-white/40")}>Systemic Causal Analysis</h2>
                <p className="text-2xl font-black italic tracking-tighter leading-none">Influence Matrix V1.0</p>
            </header>

            <div className="space-y-6">
                {DEPENDENCIES.map((dep, i) => (
                    <div key={i} className={cn(
                        "group p-6 rounded-3xl border flex items-center gap-8 transition-all hover:scale-[1.02]",
                        isOmega ? "bg-black/5 border-black/5" : "bg-white/5 border-white/5"
                    )}>
                        <div className="flex-1 flex items-center gap-6">
                            <div className={cn("p-4 rounded-2xl bg-current/10 flex items-center justify-center", dep.color)}>
                                <dep.icon size={20} />
                            </div>
                            <div className="space-y-1 text-left">
                                <div className={cn("text-[10px] font-black uppercase tracking-widest", isOmega ? "text-black" : "text-white")}>{dep.from}</div>
                                <div className="text-[9px] opacity-40 font-mono">Input Determinant</div>
                            </div>
                        </div>

                        <ArrowRight className="opacity-20" size={24} />

                        <div className="flex-1 flex items-center gap-6 justify-end text-right">
                             <div className="space-y-1">
                                <div className={cn("text-[10px] font-black uppercase tracking-widest", isOmega ? "text-black" : "text-white")}>{dep.to}</div>
                                <div className="text-[9px] opacity-40 font-mono">Functional Impact</div>
                            </div>
                            <div className={cn("p-4 rounded-2xl bg-current/10 flex items-center justify-center", dep.color)}>
                                <Activity size={20} />
                            </div>
                        </div>

                        {/* Hover Tooltip - Explains why it matters */}
                        <div className="absolute left-1/2 -top-12 -translate-x-1/2 bg-black text-white text-[9px] font-black uppercase tracking-widest px-4 py-2 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-50 pointer-events-none shadow-xl border border-white/10">
                            {dep.description}
                        </div>
                    </div>
                ))}
            </div>

            <footer className="pt-8 border-t border-current/5 flex justify-between items-center text-[9px] font-black uppercase tracking-[0.3em] opacity-30">
                <span>Determinacy: {isOmega ? '100.00% TOTAL' : 'STOCHASTIC DRIFT'}</span>
                <span>Audit Verified // System v16.0</span>
            </footer>
        </div>
    );
}

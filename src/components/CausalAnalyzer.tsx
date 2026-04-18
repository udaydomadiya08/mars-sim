'use client';

import React from 'react';
import { Share2, Zap, Wind, UserCheck, AlertTriangle, ArrowRight } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface FailurePoint {
    id: string;
    label: string;
    description: string;
    status: 'nominal' | 'degraded' | 'critical' | 'failed';
    icon: React.ComponentType<{ size?: number; className?: string }>;
}

interface Props {
  failures: Record<string, number>;
}

export default function CausalAnalyzer({ failures }: Props) {
  const points: FailurePoint[] = [
    { id: '1', label: 'POWER GRID', description: 'Photo-voltaic array integrity', status: failures['ENERGY_EXHAUSTION'] ? 'failed' : 'nominal', icon: Zap },
    { id: '2', label: 'ECLS SYSTEMS', description: 'Mechanical scrubbing & filtration', status: failures['O2_CRITICAL'] ? 'failed' : 'nominal', icon: Wind },
    { id: '3', label: 'HABITAT STABILITY', description: 'Structural & Pressure management', status: failures['POPULATION_EXTINCTION'] ? 'failed' : 'nominal', icon: UserCheck }
  ];

  return (
    <div className="bg-black/60 border border-white/10 rounded-xl p-6 backdrop-blur-xl">
       <h3 className="text-xs font-black text-white/50 uppercase tracking-[0.3em] mb-6 flex items-center gap-2">
            <Share2 size={14} className="text-orange-500" />
            Causal Failure Analysis (Black Box)
        </h3>

        <div className="relative space-y-8">
            {points.map((p, i) => (
                <div key={p.id} className="relative z-10">
                    <div className={cn(
                        "flex items-center gap-4 p-4 rounded-lg border transition-all duration-500",
                        p.status === 'failed' ? "border-red-500/50 bg-red-500/10" : "border-white/5 bg-white/5"
                    )}>
                        <div className={cn(
                            "w-10 h-10 rounded flex items-center justify-center",
                            p.status === 'failed' ? "bg-red-500 text-black" : "bg-white/10 text-white/40"
                        )}>
                            <p.icon size={20} />
                        </div>
                        <div className="flex-1">
                            <div className="text-[10px] font-black tracking-widest text-white/80">{p.label}</div>
                            <div className="text-[8px] text-white/30 uppercase">{p.description}</div>
                        </div>
                        {p.status === 'failed' && (
                             <div className="flex items-center gap-1 text-red-500 animate-pulse">
                                <AlertTriangle size={12} />
                                <span className="text-[8px] font-black uppercase tracking-tighter self-end relative bottom-[-4px]">CRITICAL FAILURE</span>
                             </div>
                        )}
                    </div>
                    {i < points.length - 1 && (
                        <div className="absolute left-9 top-14 bottom-[-32px] w-[1px] bg-gradient-to-b from-white/10 to-transparent flex items-center justify-center">
                             <ArrowRight size={8} className="rotate-90 text-white/10" />
                        </div>
                    )}
                </div>
            ))}
        </div>

        <div className="mt-8 pt-6 border-t border-white/10 space-y-4">
            <div className="text-[10px] text-white/40 font-bold uppercase tracking-widest">Dominant Failure Cascade Profile</div>
            <div className="bg-white/5 p-3 rounded">
                <div className="text-[8px] text-white/30 mb-2 uppercase italic">Recursive coupling identifies the Energy-LS link as the primary mission bottleneck.</div>
                <div className="flex justify-between items-center text-[10px] font-black text-rose-500">
                    <span>ENERGY_EXHAUSTION (Probability: {(failures['ENERGY_EXHAUSTION'] || 0) * 10}%)</span>
                </div>
            </div>
        </div>
    </div>
  );
}

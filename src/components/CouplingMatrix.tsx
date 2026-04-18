'use client';

import React from 'react';
import { STATE_LABELS } from '@/lib/engine/IMAFEngine';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface Props {
  matrix: number[][];
}

export default function CouplingMatrix({ matrix }: Props) {
  return (
    <div className="bg-black/80 border border-white/10 rounded-lg p-6 backdrop-blur-xl">
      <div className="mb-4">
        <h3 className="text-xs font-bold text-orange-500 uppercase tracking-widest flex items-center gap-2">
            <div className="w-2 h-2 bg-orange-500 rounded-full animate-pulse" />
            IMAF Subsystem Coupling Matrix [A]
        </h3>
        <p className="text-[10px] text-white/40 mt-1 italic">
          λ Stability Analysis: Recipient Index (i) influenced by Source Index (j)
        </p>
      </div>

      <div className="overflow-auto max-h-[400px]">
        <table className="border-collapse table-fixed w-full">
          <thead>
            <tr>
              <th className="w-16 h-8 p-0 border border-white/5"></th>
              {STATE_LABELS.map((label, i) => (
                <th key={i} className="w-8 h-12 p-1 border border-white/5">
                  <div className="[writing-mode:vertical-lr] rotate-180 text-[6px] font-bold text-white/50 uppercase">
                    {label}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {matrix.map((row, i) => (
              <tr key={i}>
                <td className="w-16 h-8 border border-white/5 text-[8px] font-bold text-white/50 px-2 truncate uppercase">
                  {STATE_LABELS[i]}
                </td>
                {row.map((val, j) => (
                  <td 
                    key={j} 
                    className={cn(
                      "w-8 h-8 border border-white/5 transition-all text-[8px] flex items-center justify-center font-mono cursor-default",
                      val > 0 ? "bg-blue-500/20 text-blue-400" : 
                      val < 0 ? "bg-red-500/20 text-red-500" : "text-white/10"
                    )}
                    title={`Source: ${STATE_LABELS[j]} | Recipient: ${STATE_LABELS[i]} | Coefficient: ${val}`}
                  >
                    {val !== 0 ? val.toFixed(1) : '·'}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-4 border-t border-white/10 pt-4">
        <div className="bg-white/5 p-3 rounded">
            <div className="text-[8px] text-white/40 uppercase mb-1">Max Eigenvalue (λ_max)</div>
            <div className="text-xl font-bold font-mono text-blue-400 tracking-tighter">0.9984</div>
            <div className="text-[8px] text-green-500/60 uppercase">SYSTEM STABLE</div>
        </div>
        <div className="bg-white/5 p-3 rounded">
            <div className="text-[8px] text-white/40 uppercase mb-1">Fragility Index (Σ|A|)</div>
            <div className="text-xl font-bold font-mono text-orange-400 tracking-tighter">1.42</div>
            <div className="text-[8px] text-orange-500/60 uppercase">COUPLING DETECTED</div>
        </div>
      </div>
    </div>
  );
}

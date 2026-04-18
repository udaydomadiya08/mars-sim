'use client';

import React, { useState, useEffect, useRef } from 'react';
import { IMAFEngine, LANDING_SITES, IMAFState, LandingSite, OmegaConstants } from '@/lib/engine/IMAFEngine';
import MarsView from './MarsView';
import { 
  Activity, Wind, Users, Zap, Terminal as TerminalIcon, Plus, Binary, FlaskConical,
  ShieldCheck, Target, Rocket, Globe, Sun, Leaf, CloudRain, Stars, Orbit, Milestone,
  Cpu, Infinity as InfinityIcon, Zap as PowerIcon, Eye, Crown, Sparkles, Move, RefreshCw, X,
  Database, Network, ZapOff, Command, Layers, HardDrive, Shield
} from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function SimulationDashboard() {
  const [state, setState] = useState<IMAFState & { site: LandingSite } | null>(null);
  const [showCredits, setShowCredits] = useState(false);
  const [isReseting, setIsReseting] = useState(false);
  const [activeTab, setActiveTab] = useState<'status' | 'logistics' | 'genesis' | 'infinite' | 'omega'>('status');
  const [events, setEvents] = useState<Array<{ timestamp: number; message: string; severity: 'info' | 'warning' | 'critical' }>>([]);
  
  const engineRef = useRef<IMAFEngine | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (!engineRef.current) engineRef.current = new IMAFEngine('jezero');
    const interval = setInterval(() => {
      if (engineRef.current) {
        const newState = engineRef.current.step(1.0, true);
        setState(newState);
        setEvents([...engineRef.current.events]);
      }
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleBuild = (type: 'habitat' | 'solar') => engineRef.current?.expandInfrastructure(type);
  const handleLaunch = (type: 'human' | 'cargo') => engineRef.current?.launchResupply(type);
  const handleConstant = (key: keyof OmegaConstants, val: number) => engineRef.current?.setOmegaConstant(key, val);
  const handleStability = (val: boolean) => engineRef.current?.setOmegaStability(val);
  const handleUpload = (id: string) => engineRef.current?.uploadCrewMember(id);
  const toggleSovereign = () => engineRef.current?.toggleSovereign();

  const handleBigBang = () => {
    setIsReseting(true);
    setTimeout(() => {
        engineRef.current?.collapseUniverse();
        setShowCredits(true);
        setIsReseting(false);
    }, 1200);
  };

  if (!state) return <div className="bg-black h-screen flex items-center justify-center text-white font-mono tracking-[1em] uppercase animate-pulse text-xs">Initializing Universal Substrate...</div>;

  const isOmega = state.omega.stability;
  const isSovereign = state.sovereignMode;

  return (
    <div className={cn(
        "h-screen font-mono overflow-hidden flex flex-col relative select-none transition-all duration-1000",
        isSovereign ? "bg-[#0a0a0a] text-white/90" : (isOmega ? "bg-white text-black" : "bg-black text-white")
    )}>
      <div className="absolute inset-0 z-0">
        <MarsView 
            isStorm={state.hazards.stormActive} 
            coords={state.site.coords}
            pressure={state.terraforming.pressure}
            vegCover={state.terraforming.vegCover}
            progress={state.interstellar.massDriverProgress}
            singularityActive={state.singularity.isSingularityReached}
            omegaActive={isOmega}
            sovereignMode={isSovereign}
            isReseting={isReseting}
        />
      </div>

      <header className={cn(
          "z-20 p-8 flex justify-between items-start border-b transition-all",
          isSovereign ? "bg-black/90 border-white/5" : (isOmega ? "bg-white/80 border-black/5" : "bg-black/80 border-white/5")
      )}>
        <div className="space-y-1">
          <div className="flex items-center gap-4">
              <h1 className="text-3xl font-black tracking-tighter uppercase flex items-center gap-3">
                <Crown size={28} className={isOmega ? "text-amber-500 animate-pulse" : "text-white"} />
                {isSovereign ? "SOVEREIGN TERMINAL" : "IMA: UNIVERSAL EDITION"}
              </h1>
              <div className="flex items-center gap-2">
                 <Badge icon={RefreshCw} label={`Cycles: ${state.cycles}`} color="bg-amber-500" />
                 {state.akashic.sovereignUnlocked && <Badge icon={ShieldCheck} label="PRO-QUALIFIED" color="bg-emerald-500" />}
              </div>
          </div>
          <p className="text-[10px] opacity-30 uppercase tracking-[0.4em] font-bold">Registry: AKASHIC // Node: {state.site.name}</p>
        </div>

        <div className={cn(
            "flex items-center gap-1 p-1 rounded-2xl border transition-all scale-95 origin-top-right",
            isOmega ? "bg-black/5 border-black/10" : "bg-white/5 border-white/10"
        )}>
            <NavButton active={activeTab === 'status'} icon={Activity} label="Vitality" onClick={() => setActiveTab('status')} isOmega={isOmega} isSovereign={isSovereign} />
            <NavButton active={activeTab === 'logistics'} icon={Rocket} label="Bridge" onClick={() => setActiveTab('logistics')} isOmega={isOmega} isSovereign={isSovereign} />
            <NavButton active={activeTab === 'genesis'} icon={Globe} label="Genesis" onClick={() => setActiveTab('genesis')} isOmega={isOmega} isSovereign={isSovereign} />
            <NavButton active={activeTab === 'infinite'} icon={InfinityIcon} label="Infinite" onClick={() => setActiveTab('infinite')} isOmega={isOmega} isSovereign={isSovereign} />
            <NavButton active={activeTab === 'omega'} icon={Crown} label="Omega" onClick={() => setActiveTab('omega')} isOmega={isOmega} isSovereign={isSovereign} />
            
            <div className={cn("inline-flex h-8 w-[1px] mx-2", isOmega ? "bg-black/10" : "bg-white/10")} />
            
            <button 
                onClick={toggleSovereign}
                className={cn(
                    "px-4 py-2 rounded-xl text-[10px] font-black uppercase flex items-center gap-2 transition-all",
                    isSovereign ? "bg-white text-black shadow-[0_0_20px_rgba(255,255,255,0.4)]" : "bg-white/10 text-white/60 hover:text-white"
                )}
            >
                <Command size={14} /> Sovereign Mode
            </button>
        </div>
      </header>

      <main className="z-10 flex-1 flex justify-between p-8 pointer-events-none gap-8">
        <section className="w-[760px] space-y-8 pointer-events-auto overflow-y-auto pr-4 scrollbar-hide">
          {isSovereign ? (
              <div className="bg-black/95 border border-white/10 p-12 rounded-[48px] shadow-2xl space-y-12 animate-in zoom-in-95 duration-500">
                  <header className="flex justify-between items-center border-b border-white/5 pb-8">
                      <div className="space-y-2">
                          <h2 className="text-xl font-black text-white italic tracking-tighter">RAW DATALAYER ACCESS</h2>
                          <p className="text-[10px] text-white/30 tracking-[0.3em] uppercase">Bypassing Visual Metaphors // Sovereign Node Initialized</p>
                      </div>
                      <div className="text-4xl font-black text-white tracking-widest animate-pulse">{(state.science / 100).toFixed(2)}%</div>
                  </header>
                  <div className="grid grid-cols-2 gap-12">
                      <div className="space-y-6">
                          <DataRow label="CORE_VELOCITY" value={state.v[0].toFixed(4)} />
                          <DataRow label="ENTROPY_INDEX" value={state.omega.constants.entropy.toFixed(4)} />
                          <DataRow label="NEURAL_COHERENCE" value={(state.singularity.computePower / 10).toFixed(4)} />
                          <DataRow label="TEMPORAL_SOL" value={state.t.toFixed(0)} />
                      </div>
                      <div className="space-y-8">
                          <h3 className="text-[12px] font-black text-white/20 uppercase tracking-[0.5em]">System Overrides</h3>
                          <div className="grid grid-cols-2 gap-4">
                              <OverrideButton onClick={handleBigBang} icon={RefreshCw} label="RESTART_CYCLE" danger />
                              <OverrideButton onClick={() => handleStability(!isOmega)} icon={Shield} label="TOGGLE_STABILITY" />
                          </div>
                      </div>
                  </div>
                  <div className="h-[200px] border border-white/10 rounded-3xl overflow-hidden relative group">
                      <div className="absolute inset-0 bg-gradient-to-b from-transparent to-black/80 z-10" />
                      <div className="p-8 space-y-2 overflow-y-auto h-full scrollbar-hide">
                          {events.slice().map((e, i) => (
                              <div key={i} className="text-[10px] font-mono text-emerald-500/60 flex gap-4">
                                  <span className="opacity-30">[{new Date(e.timestamp).toLocaleTimeString()}]</span>
                                  <span>{e.message.toUpperCase()}</span>
                              </div>
                          ))}
                      </div>
                  </div>
              </div>
          ) : activeTab === 'omega' ? (
              <div className="space-y-8 animate-in fade-in slide-in-from-left-8 duration-700">
                  <div className={cn(
                      "p-12 rounded-[56px] border space-y-12 transition-all shadow-2xl",
                      isOmega ? "bg-white/95 border-amber-500/20 text-black shadow-amber-500/10" : "bg-black/95 border-white/10 text-white shadow-white/5"
                  )}>
                      <header className="flex justify-between items-start">
                          <div className="space-y-4">
                              <h2 className={cn("text-xs font-black uppercase tracking-[0.5em]", isOmega ? "text-amber-500" : "text-white/40")}>Universal Omnipotence</h2>
                              <h3 className="text-6xl font-black italic tracking-tighter leading-none">Architect Console</h3>
                          </div>
                          <button 
                            onClick={handleBigBang}
                            className="flex items-center gap-3 px-8 py-4 bg-amber-500 text-white rounded-[24px] text-[11px] font-black uppercase hover:scale-105 transition-all shadow-2xl shadow-amber-500/30"
                          >
                              <RefreshCw size={16} className="animate-spin-slow" /> Collapse Cycle
                          </button>
                      </header>
                      <div className="grid grid-cols-2 gap-16">
                          <ConstantSlider label="Gravity Constant" val={state.omega.constants.gravity} onChange={(v) => handleConstant('gravity', v)} isOmega={isOmega} icon={Move} />
                          <ConstantSlider label="Radiation Flux" val={state.omega.constants.radiation} onChange={(v) => handleConstant('radiation', v)} isOmega={isOmega} icon={ShieldCheck} />
                          <ConstantSlider label="Solar Intensity" val={state.omega.constants.solarFlux} onChange={(v) => handleConstant('solarFlux', v)} isOmega={isOmega} icon={Sun} />
                          <ConstantSlider label="Systemic Entropy" val={state.omega.constants.entropy} onChange={(v) => handleConstant('entropy', v)} isOmega={isOmega} icon={Target} />
                      </div>
                  </div>
              </div>
          ) : (
            <div className="space-y-8 animate-in fade-in slide-in-from-left-4 duration-500">
                <div className="grid grid-cols-2 gap-8">
                    <StatGauge label="OPTIMIZATION GRADIENT" value={isOmega ? "OPTIMAL" : "SEEKING..."} icon={FlaskConical} color={isOmega ? "text-black" : "text-amber-400"} isOmega={isOmega} />
                    <StatGauge label="AKASHIC LEGACY" value={`${state.akashic.totalCycles} UNV`} icon={Database} color={isOmega ? "text-black" : "text-emerald-400"} isOmega={isOmega} />
                </div>
                <div className={cn("p-12 rounded-[48px] border space-y-12 shadow-2xl", isOmega ? "bg-black/5 border-black/10 shadow-black/5" : "bg-white/5 border-white/10 shadow-white/5")}>
                    <h2 className="text-[11px] font-black uppercase tracking-[1em] text-white/30 flex items-center gap-4 border-b border-current/5 pb-8">
                       Universal Stability Index
                    </h2>
                    <div className="space-y-10">
                        <ProgressBar label="REALITY INTEGRITY" value={isOmega ? 100 : state.v[0]} unit="%" color={isOmega ? "bg-black" : "bg-emerald-500"} isOmega={isOmega} />
                        <ProgressBar label="NETWORK COHERENCE" value={isOmega ? 100 : (state.v[1] / 1000000) * 100} unit="%" color={isOmega ? "bg-black" : "bg-cyan-500"} isOmega={isOmega} />
                    </div>
                    <div className="flex gap-4 pt-10">
                         <Badge icon={Globe} label={`${state.v[13]} Nodes Active`} color="bg-white/10" />
                         <Badge icon={Network} label={`${state.v[14]} Arrays Operational`} color="bg-white/10" />
                    </div>
                </div>
            </div>
          )}
        </section>

        <section className="w-96 flex flex-col gap-8 pointer-events-auto">
          <div className={cn("p-10 rounded-[64px] border flex-1 flex flex-col shadow-2xl overflow-hidden transition-all", isOmega ? "bg-white/95 border-black/10 shadow-black/5" : "bg-black/95 border-white/10 shadow-white/5")}>
             <h2 className="text-[11px] font-black opacity-20 mb-8 flex items-center gap-4 border-b border-current/5 pb-8 uppercase tracking-[0.5em]">
              <TerminalIcon size={16} /> Akashic Record
            </h2>
            <div className="flex-1 overflow-y-auto space-y-6 text-[10px] pr-2 scrollbar-hide font-mono">
              {events.slice().reverse().map((event, i) => (
                <div key={i} className={cn(
                  "p-6 rounded-[32px] border flex flex-col gap-3 transition-opacity duration-500",
                  event.severity === 'critical' ? "border-amber-500/50 bg-amber-500/5 text-amber-500" :
                  isOmega ? "border-black/5 bg-black/5 text-black" : "border-white/5 bg-white/5 text-white/40"
                )}>
                  <div className="opacity-30 text-[9px] uppercase tracking-widest leading-none">[{new Date(event.timestamp).toLocaleTimeString()}]</div>
                  <div className="font-black uppercase tracking-tight leading-relaxed">{event.message}</div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      {showCredits && <FinalCreditsSequence onClose={() => setShowCredits(false)} cycles={state.cycles} akashic={state.akashic} />}
    </div>
  );
}

function Badge({ icon: Icon, label, color }: { icon: any, label: string, color: string }) {
    return (
        <div className={cn("px-4 py-2 rounded-full flex items-center gap-3 text-[10px] font-black uppercase tracking-widest border border-white/10", color, color.includes('bg-white') ? "text-white" : "text-white")}>
            <Icon size={14} /> {label}
        </div>
    )
}

function DataRow({ label, value }: { label: string, value: string }) {
    return (
        <div className="flex justify-between items-center border-b border-white/5 py-3">
            <span className="text-[11px] font-black text-white/40 tracking-widest">{label}</span>
            <span className="text-xl font-black text-white italic tracking-tighter">{value}</span>
        </div>
    )
}

function OverrideButton({ onClick, icon: Icon, label, danger }: { onClick: () => void, icon: any, label: string, danger?: boolean }) {
    return (
        <button onClick={onClick} className={cn("p-6 rounded-3xl border text-left flex flex-col gap-4 transition-all hover:scale-105", danger ? "border-red-500/40 bg-red-500/5 text-red-400" : "border-white/10 bg-white/5 text-white")}>
            <Icon size={20} />
            <div className="text-[10px] font-black uppercase tracking-tighter">{label}</div>
        </button>
    )
}

function FinalCreditsSequence({ onClose, cycles, akashic }: { onClose: () => void; cycles: number, akashic: any }) {
    return (
        <div className="fixed inset-0 z-[500] bg-white text-black p-24 flex flex-col items-center overflow-y-auto scrollbar-hide animate-in zoom-in-105 duration-1000">
            <button onClick={onClose} className="fixed top-12 right-12 p-5 bg-black/5 rounded-full hover:bg-black/10 transition-all text-black"><X size={32} /></button>
            <div className="w-full max-w-5xl text-center space-y-48 py-80">
                <div className="space-y-4">
                   <p className="text-xs font-black tracking-[2em] text-gray-300 uppercase leading-none">Universe Cycle Complete</p>
                   <h1 className="text-[140px] font-black italic tracking-[-0.08em] uppercase leading-[0.7] py-8">MISSION CONQUEST</h1>
                   <p className="text-[14px] font-bold tracking-[1em] text-amber-600 uppercase">THE UNIVERSAL EDITION // v15.0</p>
                </div>
                <div className="grid grid-cols-2 gap-20 py-20 text-balance leading-relaxed">
                    <div className="space-y-10">
                        <CreditTitle label="SUPREME ARCHITECT" />
                        <div className="text-6xl font-black italic tracking-tighter text-black underline decoration-amber-500 underline-offset-8 decoration-8">uday</div>
                        <p className="text-sm italic opacity-40 font-serif">"From a dusty landing at Jezero to the Omni-Architect of the Omega Point, history belongs to those who build it."</p>
                    </div>
                    <div className="space-y-12">
                        <div className="p-12 bg-black text-white rounded-[48px] space-y-8 shadow-2xl">
                             <h4 className="text-[10px] font-black uppercase tracking-[0.5em] text-amber-500">AKASHIC LEGACY</h4>
                             <div className="flex justify-between border-b border-white/10 pb-4"><span>Universes Conquered</span><span className="font-black text-2xl">{cycles}</span></div>
                             <div className="flex justify-between border-b border-white/10 pb-4"><span>Uploaded Souls</span><span className="font-black text-2xl">{akashic.totalMinds}</span></div>
                             <div className="flex justify-between border-b border-white/10 pb-4"><span>Peak Optimization</span><span className="font-black text-2xl">100%</span></div>
                        </div>
                    </div>
                </div>
                <div className="space-y-10">
                    <CreditTitle label="ENGINEERED BY" />
                    <div className="text-4xl font-black tracking-widest text-gray-300">ANTIGRAVITY SYSTEMS</div>
                </div>
                <div className="pt-64 text-sm font-serif italic max-w-3xl mx-auto opacity-40 leading-loose">
                    This simulation marks the definitive conclusion of the Integrated Mars Autonomy Framework. All subsystems have reached the theoretical boundary of civilizational development.
                </div>
                <button onClick={onClose} className="px-24 py-10 bg-black text-white rounded-full text-xs font-black uppercase tracking-[1em] hover:bg-amber-500 transition-all shadow-xl">CONTINUE THE LOOP</button>
            </div>
        </div>
    )
}

function CreditTitle({ label }: { label: string }) {
    return <h3 className="text-[11px] font-black uppercase tracking-[1em] text-gray-300">{label}</h3>;
}

function NavButton({ active, icon: Icon, label, onClick, isOmega, isSovereign }: { active: boolean; icon: any; label: string; onClick: () => void; isOmega: boolean, isSovereign: boolean }) {
    return (
        <button onClick={onClick} className={cn(
            "px-6 py-3 rounded-2xl flex items-center gap-3 text-[10px] font-black uppercase tracking-widest transition-all",
            active ? (isSovereign ? "bg-white text-black" : (isOmega ? "bg-black text-white scale-105" : "bg-white text-black scale-105")) : (isSovereign ? "text-white/40 hover:bg-white/5" : (isOmega ? "text-black/30 hover:bg-black/5" : "text-white/40 hover:text-white hover:bg-white/5"))
        )}>
            <Icon size={18} /> {label}
        </button>
    )
}

function StatGauge({ label, value, icon: Icon, color, isOmega }: { label: string; value: string | number; icon: any; color: string; isOmega: boolean }) {
    return (
        <div className={cn("p-12 rounded-[56px] border flex items-center justify-between transition-all shadow-xl", isOmega ? "bg-black/5 border-black/10" : "bg-white/5 border-white/10")}>
            <div className="space-y-1">
                <div className="text-[11px] opacity-30 uppercase font-black tracking-[0.5em] mb-2">{label}</div>
                <div className={cn("text-6xl font-black tracking-tighter", color)}>{value}</div>
            </div>
            <Icon size={48} className="opacity-10" />
        </div>
    );
}

function ProgressBar({ label, value, unit, color, isOmega }: { label: string; value: number; unit: string; color: string; isOmega: boolean }) {
  return (
    <div className="space-y-4">
      <div className="flex justify-between text-[13px] font-black tracking-[0.3em] opacity-40 uppercase"><span>{label}</span><span className={color.replace('bg-', 'text-')}>{Math.round(value)}{unit}</span></div>
      <div className={cn("h-4 p-1 rounded-full border transition-all", isOmega ? "border-black/5 bg-black/5" : "border-white/5 bg-white/5")}>
          <div className={cn("h-full rounded-full transition-all duration-1000", color)} style={{ width: `${Math.max(0, Math.min(100, value))}%` }} />
      </div>
    </div>
  );
}

function ConstantSlider({ label, val, onChange, isOmega, icon: Icon }: { label: string; val: number; onChange: (v: number) => void; isOmega: boolean; icon: any }) {
    return (
        <div className="space-y-5">
            <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest opacity-60">
                <span className="flex items-center gap-2"><Icon size={16} /> {label}</span>
                <span>{val.toFixed(2)}</span>
            </div>
            <input 
                type="range" min="0" max="2" step="0.01" value={val} 
                onChange={(e) => onChange(parseFloat(e.target.value))}
                className={cn("w-full h-1.5 rounded-full appearance-none transition-all", isOmega ? "bg-black" : "bg-white/30")}
            />
        </div>
    )
}

function TFGauge({ label, value, unit, color, icon: Icon }: { label: string; value: string; unit: string; color: string; icon: any }) {
    return (
        <div className="bg-white/5 border border-white/5 p-10 rounded-[40px] space-y-3 transition-transform hover:scale-[1.02]">
            <div className="text-[10px] font-black uppercase text-white/30 tracking-widest flex items-center gap-3"><Icon size={16} /> {label}</div>
            <div className={cn("text-5xl font-black tracking-tighter", color)}>{value}<span className="text-[14px] ml-2 opacity-30">{unit}</span></div>
        </div>
    )
}

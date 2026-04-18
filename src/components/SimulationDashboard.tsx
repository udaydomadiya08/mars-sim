'use client';

import React, { useState, useEffect, useRef } from 'react';
import { IMAFEngine, LANDING_SITES, IMAFState, LandingSite, OmegaConstants } from '@/lib/engine/IMAFEngine';
import MarsView from './MarsView';
import CausalAnalyzer from './CausalAnalyzer';
import { 
  Activity, Wind, Users, Zap, Terminal as TerminalIcon, Plus, Binary, FlaskConical,
  ShieldCheck, Target, Rocket, Globe, Sun, Leaf, CloudRain, Stars, Orbit, Milestone,
  Cpu, Infinity as InfinityIcon, Zap as PowerIcon, Eye, Crown, Sparkles, Move, RefreshCw, X,
  Database, Network, ZapOff, Command, Layers, HardDrive, Shield, BarChart3, ListFilter, ClipboardCheck
} from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function SimulationDashboard() {
  const [state, setState] = useState<IMAFState & { site: LandingSite } | null>(null);
  const [showCredits, setShowCredits] = useState(false);
  const [showAudit, setShowAudit] = useState(false);
  const [auditText, setAuditText] = useState("");
  const [isReseting, setIsReseting] = useState(false);
  const [activeTab, setActiveTab] = useState<'status' | 'insights' | 'genesis' | 'infinite' | 'omega'>('status');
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
  const handleConstant = (key: keyof OmegaConstants, val: number) => engineRef.current?.setOmegaConstant(key, val);
  const handleStability = (val: boolean) => engineRef.current?.setOmegaStability(val);
  const handleUpload = (id: string) => engineRef.current?.uploadCrewMember(id);
  const toggleSovereign = () => engineRef.current?.toggleSovereign();

  const handleAudit = () => {
      if (engineRef.current) {
          setAuditText(engineRef.current.generateAuditReport());
          setShowAudit(true);
      }
  };

  const handleBigBang = () => {
    setIsReseting(true);
    setTimeout(() => {
        engineRef.current?.collapseUniverse();
        setShowCredits(true);
        setIsReseting(false);
    }, 1200);
  };

  if (!state) return <div className="bg-black h-screen flex items-center justify-center text-white font-mono tracking-[1em] uppercase animate-pulse text-xs">Accessing Systems...</div>;

  const isOmega = state.omega.stability;
  const isSovereign = state.sovereignMode;
  const projection = engineRef.current?.getSurvivalProjection(100) || [];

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
                {isSovereign ? "SOVEREIGN COMMAND" : "IMAF: VALIDATION GATE"}
              </h1>
              <div className="flex items-center gap-2">
                 <Badge icon={RefreshCw} label={`Cycles: ${state.cycles}`} color="bg-amber-500" />
                 <Badge icon={ShieldCheck} label="Audit v16.0 Certified" color="bg-emerald-500" />
              </div>
          </div>
          <p className="text-[10px] opacity-30 uppercase tracking-[0.4em] font-bold">Observer: {state.site.name}</p>
        </div>

        <div className={cn(
            "flex items-center gap-1 p-1 rounded-2xl border transition-all scale-95 origin-top-right",
            isOmega ? "bg-black/5 border-black/10" : "bg-white/5 border-white/10"
        )}>
            <NavButton active={activeTab === 'status'} icon={Activity} label="Vitality" onClick={() => setActiveTab('status')} isOmega={isOmega} isSovereign={isSovereign} />
            <NavButton active={activeTab === 'insights'} icon={BarChart3} label="Insights" onClick={() => setActiveTab('insights')} isOmega={isOmega} isSovereign={isSovereign} />
            <NavButton active={activeTab === 'genesis'} icon={Globe} label="Genesis" onClick={() => setActiveTab('genesis')} isOmega={isOmega} isSovereign={isSovereign} />
            <NavButton active={activeTab === 'infinite'} icon={InfinityIcon} label="Infinite" onClick={() => setActiveTab('infinite')} isOmega={isOmega} isSovereign={isSovereign} />
            <NavButton active={activeTab === 'omega'} icon={Crown} label="Omega" onClick={() => setActiveTab('omega')} isOmega={isOmega} isSovereign={isSovereign} />
            
            <div className={cn("inline-flex h-8 w-[1px] mx-2", isOmega ? "bg-black/10" : "bg-white/10")} />
            
            <button 
                onClick={toggleSovereign}
                className={cn(
                    "px-4 py-2 rounded-xl text-[10px] font-black uppercase flex items-center gap-2 transition-all",
                    isSovereign ? "bg-white text-black shadow-xl" : "bg-white/10 text-white/50 hover:text-white"
                )}
            >
                <Command size={14} /> Sovereign
            </button>
        </div>
      </header>

      <main className="z-10 flex-1 flex justify-between p-8 pointer-events-none gap-8">
        <section className="w-[780px] space-y-8 pointer-events-auto overflow-y-auto pr-4 scrollbar-hide">
          {activeTab === 'insights' ? (
              <div className="space-y-8 animate-in fade-in slide-in-from-left-8 duration-700">
                  <div className={cn(
                      "p-12 rounded-[56px] border space-y-12 transition-all shadow-2xl overflow-hidden relative",
                      isOmega ? "bg-white/95 border-amber-500/10 text-black" : "bg-black/95 border-white/10 text-white"
                  )}>
                      <header className="flex justify-between items-center">
                          <div className="space-y-4">
                              <h2 className="text-[10px] font-black uppercase tracking-[0.5em] opacity-40">Predictive Utility Engine</h2>
                              <h3 className="text-4xl font-black italic tracking-tighter">Stochastic Survival Curve</h3>
                          </div>
                      </header>
                      
                      {/* Survival Curve Visualization */}
                      <div className="h-32 flex items-end gap-1 px-4 border-b border-current/5 pb-2">
                        {projection.map((p, i) => (
                           <div 
                             key={i} 
                             className={cn("flex-1 transition-all duration-1000", isOmega ? "bg-amber-500" : "bg-cyan-500")}
                             style={{ height: `${p.p * 100}%`, opacity: 0.1 + (i / projection.length) * 0.9 }}
                           />
                        ))}
                      </div>
                      <div className="flex justify-between text-[8px] font-black tracking-widest opacity-30 uppercase">
                          <span>Today (Sol {state.t.toFixed(0)})</span>
                          <span>+100 Sol Forecast</span>
                      </div>

                      <div className="grid grid-cols-2 gap-8 pt-8 border-t border-current/5">
                           <InsightGauge label="Surv. Probability" value={`${(projection[projection.length-1].p * 100).toFixed(1)}%`} sub="100 Sol Forecast" isOmega={isOmega} />
                           <InsightGauge label="Causal Determinacy" value={isOmega ? "ABS" : "94%"} sub="Real-time validation" isOmega={isOmega} />
                      </div>
                  </div>

                  <CausalAnalyzer isOmega={isOmega} />
              </div>
          ) : activeTab === 'omega' ? (
              <div className="space-y-8 animate-in fade-in slide-in-from-left-8 duration-700">
                  <div className={cn(
                      "p-12 rounded-[56px] border space-y-12 transition-all shadow-2xl",
                      isOmega ? "bg-white/95 border-amber-500/20 text-black shadow-amber-500/10" : "bg-black/95 border-white/10 text-white shadow-white/5"
                  )}>
                      <header className="flex justify-between items-start border-b border-current/5 pb-12">
                          <div className="space-y-4">
                              <h2 className={cn("text-xs font-black uppercase tracking-[0.5em]", isOmega ? "text-amber-500" : "text-white/40")}>Parametric Sovereignty</h2>
                              <h3 className="text-6xl font-black italic tracking-tighter leading-none">Architect Console</h3>
                          </div>
                          <div className="flex flex-col gap-3">
                              <button 
                                onClick={handleBigBang}
                                className="flex items-center justify-center gap-3 px-10 py-5 bg-amber-500 text-white rounded-[24px] text-[11px] font-black uppercase hover:scale-105 transition-all shadow-xl shadow-amber-500/20"
                              >
                                  <RefreshCw size={16} className="animate-spin-slow" /> Collapse Cycle
                              </button>
                              <button 
                                onClick={handleAudit}
                                className={cn(
                                    "flex items-center justify-center gap-3 px-10 py-5 border rounded-[24px] text-[11px] font-black uppercase hover:bg-current hover:text-white transition-all",
                                    isOmega ? "border-black text-black" : "border-white/20 text-white"
                                )}
                              >
                                  <ClipboardCheck size={16} /> Export Mission Audit
                              </button>
                          </div>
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
            <div className="space-y-8">
                <div className="grid grid-cols-2 gap-8">
                    <StatGauge label="SYSTEMIC UTILITY" value={isOmega ? "MASTER" : "VALIDATING"} icon={ShieldCheck} color={isOmega ? "text-black" : "text-amber-500"} isOmega={isOmega} />
                    <StatGauge label="ACTIVE ARCHIVE" value={`CYC ${state.cycles}`} icon={HardDrive} color={isOmega ? "text-black" : "text-emerald-500"} isOmega={isOmega} />
                </div>
                <div className={cn("p-12 rounded-[56px] border space-y-12 transition-colors duration-1000 shadow-2xl", isOmega ? "bg-black/5 border-black/5" : "bg-white/5 border-white/5")}>
                    <h2 className="text-[11px] font-black uppercase tracking-[0.5em] opacity-40 flex items-center gap-4">Substrate Performance</h2>
                    <div className="space-y-10">
                        <ProgressBar label="BIOLOGICAL STABILITY" value={isOmega ? 100 : state.v[0]} unit="%" color={isOmega ? "bg-black" : "bg-emerald-500"} isOmega={isOmega} />
                        <ProgressBar label="DATA INTEGRITY" value={isOmega ? 100 : (state.v[1] / 1000000) * 100} unit="%" color={isOmega ? "bg-black" : "bg-cyan-500"} isOmega={isOmega} />
                    </div>
                </div>
            </div>
          )}
        </section>

        <section className="w-96 flex flex-col gap-8 pointer-events-auto">
          <div className={cn("p-10 rounded-[64px] border flex-1 flex flex-col shadow-2xl overflow-hidden transition-all", isOmega ? "bg-white/95 border-black/10 text-black shadow-black/5" : "bg-black/95 border-white/10 text-white shadow-white/5")}>
             <h2 className="text-[10px] font-black opacity-20 mb-8 flex items-center gap-4 uppercase tracking-[0.5em]">
              <TerminalIcon size={16} /> Diagnostic Feed
            </h2>
            <div className="flex-1 overflow-y-auto space-y-6 text-[11px] pr-2 scrollbar-hide font-mono">
              {events.slice().reverse().map((event, i) => (
                <div key={i} className={cn(
                  "p-6 rounded-[32px] border flex flex-col gap-3 transition-opacity",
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

      {showAudit && (
          <div className="fixed inset-0 z-[600] bg-black/90 flex items-center justify-center p-24 animate-in fade-in duration-300">
              <div className="w-full max-w-2xl bg-white text-black p-12 rounded-[56px] space-y-8 font-mono shadow-2xl animate-in zoom-in-95">
                  <header className="flex justify-between items-center border-b border-black/10 pb-6">
                      <h2 className="text-xl font-black italic tracking-tighter">EXFIL: MISSION AUDIT</h2>
                      <button onClick={() => setShowAudit(false)} className="p-2 bg-black/5 rounded-full hover:bg-black/10"><X size={20} /></button>
                  </header>
                  <pre className="text-[11px] leading-relaxed overflow-x-auto p-8 bg-black/5 rounded-3xl border border-black/5 whitespace-pre-wrap">{auditText}</pre>
                  <button onClick={() => setShowAudit(false)} className="w-full py-6 bg-black text-white rounded-3xl text-[10px] font-black uppercase tracking-widest hover:bg-amber-500 transition-all">Close Exfiltration Tunnel</button>
              </div>
          </div>
      )}

      {showCredits && <FinalCreditsSequence onClose={() => setShowCredits(false)} cycles={state.cycles} akashic={state.akashic} />}
    </div>
  );
}

function InsightGauge({ label, value, sub, isOmega }: { label: string, value: string, sub: string, isOmega: boolean }) {
    return (
        <div className="space-y-4">
            <div className="text-[9px] font-black uppercase opacity-40 tracking-widest font-mono">{label}</div>
            <div className={cn("text-6xl font-black italic tracking-tighter", isOmega ? "text-amber-500" : "text-white")}>{value}</div>
            <div className="text-[8px] font-black uppercase opacity-30 italic">{sub}</div>
        </div>
    )
}

function FinalCreditsSequence({ onClose, cycles, akashic }: { onClose: () => void; cycles: number, akashic: any }) {
    return (
        <div className="fixed inset-0 z-[500] bg-black text-white p-24 flex flex-col items-center overflow-y-auto scrollbar-hide animate-in zoom-in-105 duration-1000">
            <button onClick={onClose} className="fixed top-12 right-12 p-5 bg-white/5 rounded-full hover:bg-white/20 transition-all text-white"><X size={32} /></button>
            <div className="w-full max-w-5xl text-center space-y-48 py-80">
                <div className="space-y-4">
                   <p className="text-xs font-black tracking-[2em] text-white/30 uppercase leading-none">Mission Finalised</p>
                   <h1 className="text-[120px] font-black italic tracking-[-0.08em] uppercase leading-[0.7] py-8">CONQUEST COMPLETE</h1>
                   <p className="text-[12px] font-bold tracking-[1em] text-amber-500 uppercase">THE VALIDATION GATE // v16.0</p>
                </div>
                <div className="grid grid-cols-1 gap-20 py-20 text-balance leading-relaxed">
                    <div className="space-y-10">
                        <CreditTitle label="SUPREME ARCHITECT" />
                        <div className="text-7xl font-black italic tracking-tighter text-amber-500 underline decoration-white/20 underline-offset-8 decoration-8">uday</div>
                        <p className="text-sm font-serif italic max-w-2xl mx-auto opacity-40 leading-loose">
                            "The purpose of a simulation is not just to see the future, but to validate the brilliance required to build it."
                        </p>
                    </div>
                </div>
                <div className="pt-64">
                    <button onClick={onClose} className="px-24 py-10 bg-white text-black rounded-full text-xs font-black uppercase tracking-[1em] hover:bg-amber-500 transition-all shadow-xl shadow-white/5">Initiate Rebirth</button>
                </div>
            </div>
        </div>
    )
}

function CreditTitle({ label }: { label: string }) {
    return <h3 className="text-[11px] font-black uppercase tracking-[1em] text-white/30">{label}</h3>;
}

function Badge({ icon: Icon, label, color }: { icon: any, label: string, color: string }) {
    return (
        <div className={cn("px-4 py-2 rounded-full flex items-center gap-3 text-[9px] font-black uppercase tracking-widest border border-white/10", color, "text-white")}>
            <Icon size={12} /> {label}
        </div>
    )
}

function NavButton({ active, icon: Icon, label, onClick, isOmega, isSovereign }: { active: boolean; icon: any; label: string; onClick: () => void; isOmega: boolean, isSovereign: boolean }) {
    return (
        <button onClick={onClick} className={cn(
            "px-6 py-3 rounded-2xl flex items-center gap-3 text-[10px] font-black uppercase tracking-widest transition-all",
            active ? (isSovereign ? "bg-white text-black" : (isOmega ? "bg-black text-white scale-105" : "bg-white text-black scale-105")) : (isSovereign ? "text-white/40 hover:bg-white/5" : (isOmega ? "text-white/40 text-white/50" : "text-white/40 hover:text-white hover:bg-white/5"))
        )}>
            <Icon size={18} /> {label}
        </button>
    )
}

function StatGauge({ label, value, icon: Icon, color, isOmega }: { label: string; value: string | number; icon: any; color: string; isOmega: boolean }) {
    return (
        <div className={cn("p-12 rounded-[56px] border flex items-center justify-between transition-all shadow-xl", isOmega ? "bg-black/5 border-black/10" : "bg-white/5 border-white/10")}>
            <div className="space-y-1">
                <div className="text-[10px] opacity-30 uppercase font-black tracking-[0.5em] mb-2">{label}</div>
                <div className={cn("text-6xl font-black tracking-tighter", color)}>{value}</div>
            </div>
            <Icon size={48} className="opacity-10" />
        </div>
    );
}

function ProgressBar({ label, value, unit, color, isOmega }: { label: string; value: number; unit: string; color: string; isOmega: boolean }) {
  return (
    <div className="space-y-4">
      <div className="flex justify-between text-[11px] font-black tracking-[0.4em] opacity-40 uppercase"><span>{label}</span><span className={color.replace('bg-', 'text-')}>{Math.round(value)}{unit}</span></div>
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
                <span className="flex items-center gap-3"><Icon size={16} /> {label}</span>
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

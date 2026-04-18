import { HazardEngine, HazardState } from './HazardEngine';

export interface LandingSite {
    id: string;
    name: string;
    description: string;
    modifiers: { solar: number; ice: number; thermal: number; dust: number; };
    coords: [number, number];
}

export type CrewRole = 'Engineer' | 'Scientist' | 'Medic' | 'Commander' | 'DigitalEntity';

export interface CrewMember {
    id: string;
    name: string;
    role: CrewRole;
    health: number;
    morale: number;
    isDigital?: boolean;
}

export interface ResupplyShip {
    id: string;
    name: string;
    eta: number; 
    status: 'transit' | 'edl' | 'arrived' | 'failed';
    payload: any;
}

export interface PlanetaryThreat {
    id: string;
    mass: number;
    tti: number;
    prob: number;
    mitigated: boolean;
}

export interface OmegaConstants {
    gravity: number;
    radiation: number;
    solarFlux: number;
    entropy: number;
}

export interface AkashicRecord {
    peakScience: number;
    totalCycles: number;
    totalMinds: number;
    sovereignUnlocked: boolean;
}

export interface IMAFState {
    v: number[];
    t: number;
    hazards: HazardState;
    science: number;
    upgrades: { radShielding: number; solarEff: number; isruEff: number; kineticDefense: number; };
    crew: CrewMember[];
    ships: ResupplyShip[];
    activeThreat?: PlanetaryThreat;
    terraforming: { pressure: number; temp: number; vegCover: number; mirrors: number; scrubbers: number; };
    interstellar: { massDriverProgress: number; isProbeLaunched: boolean; starchildScience: number; };
    singularity: { uploadedCount: number; computePower: number; totalBandwidth: number; isSingularityReached: boolean; };
    omega: { stability: boolean; constants: OmegaConstants; };
    cycles: number;
    akashic: AkashicRecord;
    sovereignMode: boolean;
    governorActive: boolean;
}

export const LANDING_SITES: Record<string, LandingSite> = {
    'jezero': { id: 'jezero', name: 'Jezero Crater', description: 'Ancient river delta.', modifiers: { solar: 1.0, ice: 1.5, thermal: 1.0, dust: 1.2 }, coords: [18.4, 77.5] },
    'olympus': { id: 'olympus', name: 'Olympus Mons', description: 'Highest peak.', modifiers: { solar: 1.3, ice: 0.5, thermal: 0.8, dust: 0.7 }, coords: [18.6, 226.2] },
    'valles': { id: 'valles', name: 'Valles Marineris', description: 'Great canyon.', modifiers: { solar: 0.8, ice: 1.1, thermal: 1.3, dust: 0.9 }, coords: [-13.9, 300.8] }
};

export const INITIAL_CREW: CrewMember[] = [
    { id: 'c1', name: 'Dr. Sarah Chen', role: 'Commander', health: 1.0, morale: 1.0 },
    { id: 'c2', name: 'Marcus Thorne', role: 'Engineer', health: 1.0, morale: 1.0 },
    { id: 'c3', name: 'Elena Rodriguez', role: 'Medic', health: 1.0, morale: 1.0 },
    { id: 'c4', name: 'Sora Tanaka', role: 'Scientist', health: 1.0, morale: 1.0 },
    { id: 'c5', name: 'Vikram Singh', role: 'Engineer', health: 1.0, morale: 1.0 },
    { id: 'c6', name: 'Anya Sokolov', role: 'Scientist', health: 1.0, morale: 1.0 }
];

export const STATE_LABELS = ["O2_LEVEL", "ENERGY_RESERVE", "FOOD_RESERVE", "POPULATION", "PSYCH_EFFICIENCY", "INTEGRITY_LS", "INTEGRITY_ENERGY", "INTEGRITY_INFRA", "BACKLOG_LS", "BACKLOG_ENERGY", "BACKLOG_INFRA", "TEMPERATURE", "RAD_DOSE", "INFRA_HABITATS", "INFRA_SOLAR", "INV_METAL", "INV_ICE"];

export class IMAFEngine {
  public state: IMAFState;
  public events: Array<{ timestamp: number; message: string; severity: 'info' | 'warning' | 'critical' }>;
  private hazardEngine: HazardEngine;
  private currentSite: LandingSite;

  constructor(siteId: string = 'jezero') {
    this.hazardEngine = new HazardEngine();
    this.currentSite = LANDING_SITES[siteId] || LANDING_SITES['jezero'];
    this.state = this.getInitialState();
    this.events = [];
    this.syncAkashic();
  }

  private getInitialState(): IMAFState {
      return {
          v: [100.0, 1000000.0, 5000.0, 6.0, 1.0, 1.0, 1.0, 1.0, 0.0, 0.0, 0.0, 22.0, 0.0, 10, 1.0, 500.0, 500.0],
          t: 0,
          hazards: this.hazardEngine.step(),
          science: 0,
          upgrades: { radShielding: 0, solarEff: 0, isruEff: 0, kineticDefense: 0 },
          crew: JSON.parse(JSON.stringify(INITIAL_CREW)),
          ships: [],
          terraforming: { pressure: 0.006, temp: -60, vegCover: 0, mirrors: 0, scrubbers: 0 },
          interstellar: { massDriverProgress: 0, isProbeLaunched: false, starchildScience: 0 },
          singularity: { uploadedCount: 0, computePower: 0, totalBandwidth: 100, isSingularityReached: false },
          omega: { stability: false, constants: { gravity: 1.0, radiation: 1.0, solarFlux: 1.0, entropy: 1.0 } },
          cycles: 0,
          akashic: { peakScience: 0, totalCycles: 0, totalMinds: 0, sovereignUnlocked: false },
          sovereignMode: false,
          governorActive: false
      };
  }

  private syncAkashic() {
      if (typeof window === 'undefined') return;
      const stored = localStorage.getItem('IMAF_AKASHIC');
      if (stored) {
          try {
              const data = JSON.parse(stored);
              this.state.akashic = data;
              this.state.cycles = data.totalCycles;
          } catch (e) {}
      }
  }

  private saveAkashic() {
      if (typeof window === 'undefined') return;
      const data: AkashicRecord = {
          peakScience: Math.max(this.state.akashic.peakScience, this.state.science),
          totalCycles: this.state.cycles,
          totalMinds: this.state.akashic.totalMinds + this.state.singularity.uploadedCount,
          sovereignUnlocked: this.state.akashic.sovereignUnlocked || this.state.singularity.isSingularityReached
      };
      localStorage.setItem('IMAF_AKASHIC', JSON.stringify(data));
      this.state.akashic = data;
  }

  public step(dt: number = 1.0, stochastic: boolean = false): IMAFState & { site: LandingSite } {
    this.state.t += dt;
    this.state.hazards = this.hazardEngine.step();

    this.processTerraforming(dt);
    this.processInterstellar(dt);
    this.processSingularity(dt);

    if (this.state.hazards.activeThreat && !this.state.activeThreat) {
        this.state.activeThreat = { ...this.state.hazards.activeThreat, mitigated: false };
    }

    if (this.state.activeThreat && !this.state.activeThreat.mitigated) {
        this.state.activeThreat.tti -= dt;
        if (this.state.activeThreat.tti <= 0) { this.processImpact(this.state.activeThreat); this.state.activeThreat = undefined; }
    }

    const counts = this.getSpecialtyCounts();
    const cycleBonus = 1.0 + (this.state.cycles * 5); 
    const omegaBonus = this.state.omega.stability ? 100.0 : (1.0 + this.state.singularity.uploadedCount * 0.5);
    this.state.science += this.state.v[3] * 0.01 * ((this.state.v[5] + this.state.v[6] + this.state.v[7]) / 3) * (1.0 + counts.sci * 0.15) * omegaBonus * cycleBonus * dt;

    const F_x = this.getDeltas(this.state.v, this.state.hazards, counts);
    for (let i = 0; i < 17; i++) { 
        if (this.state.omega.stability) continue; 
        this.state.v[i] += F_x[i] * dt + (stochastic ? (Math.random() - 0.5) * 0.001 : 0); 
    }

    this.updateCrewHealth(dt, counts.med);
    this.updateShips(dt);
    this.applyConstraints(this.state.v);
    
    if (Math.round(this.state.t) % 100 === 0) this.saveAkashic();

    return { ...this.state, v: [...this.state.v], site: this.currentSite };
  }

  public generateAuditReport(): string {
      const v = this.state.v;
      const oc = this.state.omega.constants;
      const scores = {
          biological: Math.round(v[0] / 100 * 100),
          infrastructural: Math.round(Math.min(100, (v[13] + v[14]) / 50 * 100)),
          informational: Math.round(Math.min(100, this.state.singularity.computePower / 1000)),
          resilience: this.state.omega.stability ? 100 : Math.round(100 / (1 + oc.entropy))
      };
      
      return `
IMAF MISSION AUDIT - CYCLE ${this.state.cycles}
==========================================
STATUS: ${this.state.omega.stability ? 'ZERO-ENTROPY SOVEREIGNTY' : 'STOCHASTIC ADAPTATION'}
SITE: ${this.currentSite.name.toUpperCase()}

QUANTITATIVE PERFORMANCE MATRICES:
- Biological Integrity: ${scores.biological}%
- Infra-Density: ${scores.infrastructural}%
- Neural Coherence: ${scores.informational}%
- Systemic Resilience: ${scores.resilience}/100

OMEGA CONSTANT CONFIGURATION:
- G_CONST: ${oc.gravity.toFixed(2)}
- RAD_FLUX: ${oc.radiation.toFixed(2)}
- SOLAR_IRR: ${oc.solarFlux.toFixed(2)}
- ENTROPY_L: ${oc.entropy.toFixed(2)}

CONCLUSION:
The colony exhibits ${this.state.omega.stability ? 'Absolute Stability' : 'Positive Evolutionary Trajectory'}.
Generated by the Akashic Archive Protocol v16.0.
      `.trim();
  }

  public getSurvivalProjection(solCount: number = 100): { t: number, p: number }[] {
      const projection = [];
      const tempV = [...this.state.v];
      const counts = this.getSpecialtyCounts();
      
      for (let i = 0; i <= solCount; i += 10) {
          const stabilityMult = 1.0 / (1.0 + this.state.cycles * 2);
          const entropy = this.state.omega.constants.entropy * stabilityMult;
          const decay = Math.pow(0.99, i * entropy);
          let p = this.state.omega.stability ? 1.0 : ( (tempV[0] / 100) * decay );
          projection.push({ t: this.state.t + i, p: Math.max(0, Math.min(1, p)) });
      }
      return projection;
  }

  public collapseUniverse() {
      this.saveAkashic();
      const { science, upgrades, cycles, omega, akashic, sovereignMode } = this.state;
      this.state = this.getInitialState();
      this.state.science = science;
      this.state.upgrades = upgrades;
      this.state.cycles = cycles + 1;
      this.state.akashic = akashic;
      this.state.omega = omega;
      this.state.sovereignMode = sovereignMode;
      this.addEvent('critical', `BIG BANG: CYCLE ${this.state.cycles} RECORDED.`);
  }

  public toggleSovereign() { this.state.sovereignMode = !this.state.sovereignMode; }
  public setOmegaConstant(key: keyof OmegaConstants, val: number) { this.state.omega.constants[key] = val; }
  public setOmegaStability(active: boolean) {
      this.state.omega.stability = active;
      if (active) { this.state.v[0] = 100; this.state.v[1] = 1000000000; this.state.v[5] = 1; this.state.v[6] = 1; this.state.v[7] = 1; }
  }

  private processSingularity(dt: number) {
      const s = this.state.singularity;
      s.computePower = (this.state.v[1] / 100000) * (1 + s.uploadedCount + this.state.cycles);
      if (s.uploadedCount >= 6 && !s.isSingularityReached) { s.isSingularityReached = true; this.addEvent('critical', 'SINGULARITY ACHIEVED.'); this.saveAkashic(); }
  }

  public uploadCrewMember(id: string) {
      const crew = this.state.crew.find(c => c.id === id);
      if (!crew || crew.isDigital) return;
      this.state.science = Math.max(0, this.state.science - 5000);
      crew.isDigital = true; crew.role = 'DigitalEntity'; this.state.singularity.uploadedCount += 1;
  }

  private processTerraforming(dt: number) {
      const tf = this.state.terraforming; const v = this.state.v; const tfMult = this.state.omega.constants.solarFlux;
      if (tf.mirrors > 0 && v[1] > 200000) { const pDelta = tf.mirrors * 0.0001 * tfMult; tf.pressure = Math.min(1.0, tf.pressure + pDelta * dt); tf.temp = Math.min(20, tf.temp + (pDelta * 100) * dt); }
  }

  private processInterstellar(dt: number) { if (this.state.interstellar.isProbeLaunched) this.state.interstellar.starchildScience += 10.0 * dt * this.state.omega.constants.entropy; }
  public constructMegastructure() { this.state.interstellar.massDriverProgress = Math.min(1.0, this.state.interstellar.massDriverProgress + 0.1); }
  public launchInterstellarProbe() { if (this.state.interstellar.massDriverProgress >= 1.0) { this.state.interstellar.isProbeLaunched = true; this.addEvent('critical', 'INTERSTELLAR LAUNCH.'); } }
  private processImpact(threat: PlanetaryThreat) { if (this.state.omega.stability) return; this.state.v[13] = Math.floor(this.state.v[13] * 0.5); this.state.crew.forEach(c => { if (!c.isDigital) c.health = 0; }); }
  public launchDeflectionSalvo() { if (this.state.activeThreat) this.state.activeThreat.mitigated = true; }
  public launchResupply(type: 'human' | 'cargo') { this.state.ships.push({ id: `s_${Date.now()}`, name: 'ATLAS', eta: 50, status: 'transit', payload: { metal: 1000 } }); }
  private updateShips(dt: number) { this.state.ships.forEach(ship => { if (ship.status === 'transit') { ship.eta -= dt; if (ship.eta <= 0) ship.status = 'arrived'; } }); }
  public getIntelligenceReport() { const v = this.state.v; const si = (Math.min(1.0, v[0] / 20.0) * 0.4 + Math.min(1.0, v[1] / 500000) * 0.3 + (v[5] + v[6] + v[7]) / 3 * 0.3) * 100; return { si: Math.round(si), risk: 0, value: Math.round(this.state.science / 10), projection: [] }; }
  private getSpecialtyCounts() { const alive = this.state.crew.filter(c => c.health > 0.2 || c.isDigital); return { eng: alive.filter(c => c.role === 'Engineer').length, sci: alive.filter(c => c.role === 'Scientist' || c.role === 'DigitalEntity').length, med: alive.filter(c => c.role === 'Medic').length }; }

  private getDeltas(v: number[], h: HazardState, counts: { eng: number, sci: number, med: number }): number[] {
    const d = Array(17).fill(0); const s = this.currentSite; const oc = this.state.omega.constants;
    const stabilityMult = 1.0 / (1.0 + this.state.cycles * 2);
    const entropyMult = oc.entropy * stabilityMult;
    const p = this.state.terraforming.pressure; const bioPop = this.state.crew.filter(c => !c.isDigital && c.health > 0).length;
    d[0] = (-v[3] * 0.08 * entropyMult) + (v[5] * v[13] * 0.8) - h.leakRate * entropyMult;
    d[1] = -v[3] * 12.0 * entropyMult + (v[6] * v[14] * 1200.0) * h.solarMult * s.modifiers.solar * oc.solarFlux;
    d[2] = (v[3] * 0.2 + v[13] * 5.0) - (bioPop * 2.0 * entropyMult);
    d[11] = (v[3] * 0.1 + (v[13] + v[14]) * 0.5 - 0.5 * s.modifiers.thermal) * 0.1 * oc.gravity;
    d[12] = h.radLevel * (1.0 - (p * 0.8)) * oc.radiation * entropyMult;
    d[16] = 5.0 * s.modifiers.ice; d[15] = 2.0; d[5] = -0.0001 * entropyMult; d[6] = -0.0001 * entropyMult; d[7] = -0.0001 * entropyMult;
    return d;
  }

  private updateCrewHealth(dt: number, medCount: number) { const v = this.state.v; const oc = this.state.omega.constants; this.state.crew.forEach(member => { if (member.isDigital || member.health <= 0) return; member.health = Math.max(0, Math.min(1, member.health + (- (this.state.hazards.radLevel * 0.0001 * oc.radiation) + (v[0] < 20 ? -0.01 : 0) + medCount * 0.0002) * dt)); }); this.state.v[3] = this.state.crew.filter(c => c.health > 0 || c.isDigital).length; }
  public expandInfrastructure(type: 'habitat' | 'solar') { const v = this.state.v; if (type === 'habitat') v[13] += 1; else v[14] += 1; }
  public purchaseUpgrade(tech: keyof IMAFState['upgrades']) { (this.state.upgrades as any)[tech] += 1; }
  public launchTerraformer(type: 'mirror' | 'scrubber') { if (type === 'mirror') this.state.terraforming.mirrors += 1; else this.state.terraforming.scrubbers += 1; }
  private applyConstraints(v: number[]) { v[0] = Math.max(0, Math.min(100, v[0])); v[1] = Math.max(0, v[1]); v[5] = Math.max(0, Math.min(1, v[5])); v[6] = Math.max(0, Math.min(1, v[6])); v[7] = Math.max(0, Math.min(1, v[7])); }
  private addEvent(severity: 'info' | 'warning' | 'critical', message: string) { this.events.push({ timestamp: Date.now(), message, severity }); if (this.events.length > 20) this.events.shift(); }
}

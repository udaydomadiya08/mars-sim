export interface SimState {
  day: number;
  population: number;
  oxygen: number;
  co2: number;
  energy: number;
  integrity: number;
  food: number;
  metal: number;
  electronics: number;
  filters: number;
  backlog: number;
  isStorm: boolean;
  stormSeverity: number;
  events: Array<{ timestamp: number; type: string; message: string; severity: 'info' | 'warning' | 'critical' }>;
}

export class MarsSimulationEngine {
  private state: SimState;

  constructor(initialState?: Partial<SimState>) {
    this.state = {
      day: 0,
      population: 100,
      oxygen: 100,
      co2: 0.03,
      energy: 800000,
      integrity: 1.0,
      food: 5000,
      metal: 1000,
      electronics: 500,
      filters: 100,
      backlog: 0,
      isStorm: false,
      stormSeverity: 0,
      events: [],
      ...initialState,
    };
    
    this.addEvent('info', 'SYSTEM INITIALIZED: Awaiting telecommand.');
  }

  public tick(): SimState {
    this.state.day += 1;
    
    // 1. Environment Step
    this.updateEnvironment();
    
    // 2. Energy Step
    this.updateEnergy();
    
    // 3. Life Support Step
    this.updateLifeSupport();
    
    // 4. Maintenance & Integrity
    this.updateMaintenance();

    // 5. Population Step
    this.updatePopulation();

    return this.getState();
  }

  private updateEnvironment() {
    // Probability of dust storms
    if (!this.state.isStorm && Math.random() < 0.02) {
      this.state.isStorm = true;
      this.state.stormSeverity = 0.5 + Math.random() * 0.45;
      this.addEvent('critical', `MAJOR DUST STORM DETECTED: Severity ${Math.round(this.state.stormSeverity * 100)}%`);
    } else if (this.state.isStorm && Math.random() < 0.1) {
      this.state.isStorm = false;
      this.state.stormSeverity = 0;
      this.addEvent('info', 'STORM CLEARED: Re-enabling optimal solar collection.');
    }
  }

  private updateEnergy() {
    const baseProduction = 1200; // units per day
    const reduction = 1.0 - (this.state.isStorm ? this.state.stormSeverity : 0);
    const solarProduction = baseProduction * reduction * (0.5 + 0.5 * this.state.integrity);
    
    this.state.energy += solarProduction;
    
    // Consumption
    const usage = (this.state.population * 8) + (this.state.isStorm ? 500 : 0);
    this.state.energy -= usage;

    if (this.state.energy < 5000) {
      this.addEvent('warning', 'EXTREME LOW ENERGY: Emergency power protocols active.');
    }
    
    this.state.energy = Math.max(0, this.state.energy);
  }

  private updateLifeSupport() {
    // Basic respiration
    this.state.oxygen -= (this.state.population * 0.08);
    this.state.co2 += (this.state.population * 0.05);
    
    // Scrubbing (Mechanical + Plants)
    const scrubbingBase = 12.0 * this.state.integrity;
    this.state.oxygen += scrubbingBase * 0.45;
    this.state.co2 -= scrubbingBase * 0.35;

    // CO2 Toxicity
    if (this.state.co2 > 2.0) {
      this.addEvent('warning', 'CRITICAL CO2 LEVELS: Scrubber saturation reached.');
      this.state.integrity -= 0.001;
    }

    this.state.oxygen = Math.max(0, Math.min(100, this.state.oxygen));
    this.state.co2 = Math.max(0.01, Math.min(10, this.state.co2));
  }

  private updateMaintenance() {
    // Degradation over time
    this.state.integrity -= 0.0001;
    
    // Random failures
    if (Math.random() < 0.005) {
      const damage = 0.05 + Math.random() * 0.1;
      this.state.integrity -= damage;
      this.addEvent('critical', 'STRUCTURAL BREACH DETECTED: Integrity compromised.');
    }

    if (this.state.integrity < 0.3) {
       this.addEvent('critical', 'COLLAPSE IMMINENT: Integrity below safety threshold.');
    }
    
    this.state.integrity = Math.max(0, this.state.integrity);
  }

  private updatePopulation() {
    if (this.state.oxygen < 15 || this.state.energy === 0) {
      const loss = Math.ceil(this.state.population * 0.01);
      this.state.population -= loss;
      if (loss > 0) this.addEvent('critical', `FATALITIES REPORTED: ${loss} colonists lost.`);
    }
    
    this.state.population = Math.max(0, this.state.population);
  }

  private addEvent(severity: 'info' | 'warning' | 'critical', message: string) {
    this.state.events.push({
      timestamp: Date.now(),
      type: 'SYSTEM',
      message,
      severity
    });
    if (this.state.events.length > 30) this.state.events.shift();
  }

  public deployScrubbers() {
    if (this.state.energy > 5000 && this.state.filters > 0) {
      this.state.energy -= 5000;
      this.state.filters -= 1;
      this.state.oxygen = Math.min(100, this.state.oxygen + 15);
      this.state.co2 = Math.max(0.01, this.state.co2 - 0.5);
      this.addEvent('info', 'COMMAND: Emergency scrubbing deployed. Filters consumed.');
    } else {
      this.addEvent('warning', 'INSUFFICIENT RESOURCES: Scrubbing failed.');
    }
  }

  public rationFood() {
    this.addEvent('info', 'COMMAND: Rationing protocols activated. Energy consumption reduced.');
  }

  public getState(): SimState {
    return { ...this.state, events: [...this.state.events] };
  }
}

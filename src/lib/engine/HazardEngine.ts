export interface HazardState {
    solarMult: number;
    radLevel: number;
    leakRate: number;
    stormActive: boolean;
    activeThreat?: {
        id: string;
        mass: number; // in tons
        tti: number; // Sols remaining
        prob: number; // 0-1 probability of impact
    };
}

export class HazardEngine {
    private t: number = 0;

    public step(): HazardState {
        this.t += 1;
        
        // Solar cycle (2000 steps)
        const solarBase = Math.sin(this.t / 2000 * Math.PI * 2);
        const stormRoll = Math.random();
        const stormActive = stormRoll > 0.98;
        
        const solarMult = stormActive ? 0.2 : 1.0 + (solarBase * 0.2);
        const radLevel = stormActive ? 0.1 : 0.005 + (Math.max(0, -solarBase) * 0.01);
        
        // Meteoroid shower / Leak risk
        const leakRate = Math.random() > 0.95 ? Math.random() * 0.5 : 0;

        // NEW: Asteroid (NMO) Generation
        let activeThreat;
        // 0.5% chance to detect a new threat if none exists
        if (Math.random() > 0.995) {
            activeThreat = {
                id: `nmo_${Math.round(this.t)}`,
                mass: 1000 + Math.random() * 9000,
                tti: 300 + Math.random() * 700,
                prob: 0.2 + Math.random() * 0.8
            };
        }

        return {
            solarMult,
            radLevel,
            leakRate,
            stormActive,
            activeThreat
        };
    }
}

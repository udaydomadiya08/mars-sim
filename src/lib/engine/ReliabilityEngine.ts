import { IMAFEngine, IMAFState } from './IMAFEngine';

export interface CertificationResult {
  pms: number; // Probability of Mission Success (0.0-1.0)
  meanSurvivalSol: number;
  failureModes: Record<string, number>;
  totalTrials: number;
  distribution: number[]; // Array of survival days for histogram
}

export class ReliabilityEngine {
  /**
   * Runs a Monte Carlo sweep to certify mission reliability.
   */
  public certify(initialState: IMAFState, trials: number = 100, targetDays: number = 365): CertificationResult {
    const survivalDays: number[] = [];
    const failureModes: Record<string, number> = {};
    let successes = 0;

    for (let i = 0; i < trials; i++) {
      // Create a clean engine instance for each trial
      const trialEngine = new IMAFEngine();
      trialEngine.state = JSON.parse(JSON.stringify(initialState));
      
      let missionFailed = false;
      let missionDay = trialEngine.state.t;

      // Run until target days or failure
      for (let day = 0; day < targetDays; day++) {
        const state = trialEngine.step(1.0, true); // Run with STOCHASTIC noise
        missionDay = state.t;

        // Failure Criteria (Aerospace Reliability Standards)
        if (state.v[0] < 15) { // O2 Depletion
          this.logFailure(failureModes, 'O2_CRITICAL');
          missionFailed = true;
          break;
        }
        if (state.v[1] <= 0) { // Total Energy Depletion
          this.logFailure(failureModes, 'ENERGY_EXHAUSTION');
          missionFailed = true;
          break;
        }
        if (state.v[3] < 1) { // Total Population Loss
          this.logFailure(failureModes, 'POPULATION_EXTINCTION');
          missionFailed = true;
          break;
        }
      }

      if (!missionFailed) {
        successes++;
        survivalDays.push(targetDays);
      } else {
        survivalDays.push(missionDay);
      }
    }

    return {
      pms: successes / trials,
      meanSurvivalSol: survivalDays.reduce((a, b) => a + b, 0) / trials,
      failureModes,
      totalTrials: trials,
      distribution: survivalDays
    };
  }

  private logFailure(modes: Record<string, number>, type: string) {
    modes[type] = (modes[type] || 0) + 1;
  }
}

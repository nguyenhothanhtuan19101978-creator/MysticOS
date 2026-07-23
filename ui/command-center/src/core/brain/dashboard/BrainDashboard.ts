import type { BrainMetrics } from "./BrainMetrics";
import type { BrainHealth } from "./BrainHealth";
import type { BrainAge } from "./BrainAge";

export interface BrainDashboard {

  age: BrainAge;

  metrics: BrainMetrics;

  health: BrainHealth;

}
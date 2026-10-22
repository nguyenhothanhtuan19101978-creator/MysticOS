export interface BrainDecisionContract {
  id: string;

  source:
    | "MYSTIC_EYES"
    | "MEMORY"
    | "GRAPH"
    | "REASONING"
    | "PREDICTION"
    | "EVOLUTION";

  action: string;

  confidence: number;
}

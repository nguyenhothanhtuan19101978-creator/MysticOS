export interface DesignEvolutionProposal {

  id: string;

  source:
    | "BRAIN"
    | "MYSTIC_EYES"
    | "ARCHITECT";


  targetSurface: string;


  currentState: string;


  proposedState: string;


  reason: string;


  confidence: number;

}

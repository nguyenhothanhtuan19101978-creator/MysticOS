import type {
  StrategicPlanningContext
} from "./CivilizationStrategicPlanningContract";

export interface StrategicPlanningEvidence {
  evidenceId: string;
  source: string;
  summary: string;
  confidence: number;
  createdAt: number;
}

export class CivilizationStrategicPlanningEvidenceAdapter {

  createContext(
    civilizationId: string,
    knowledgeContextIds: string[] = [],
    memoryContextIds: string[] = []
  ): StrategicPlanningContext {
    return {
      civilizationId,
      knowledgeContextIds,
      memoryContextIds,
      createdAt: Date.now()
    };
  }

  normalizeEvidence(
    evidence: StrategicPlanningEvidence
  ): StrategicPlanningEvidence {
    return {
      ...evidence,
      confidence: Math.max(0, Math.min(1, evidence.confidence))
    };
  }
}

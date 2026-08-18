import type { RepairEvidence } from "./RepairEvidence";
import type { RepairConfidence } from "./RepairConfidence";
import { RepairStrategy } from "./RepairStrategy";


export interface RepairProposal {

  id: string;


  issue:
    | "DEPENDENCY_VIOLATION"
    | "MISSING_CONTRACT"
    | "RUNTIME_RISK"
    | "DEAD_COMPONENT"
    | "UNKNOWN";


  severity:
    | "LOW"
    | "MEDIUM"
    | "HIGH"
    | "CRITICAL";


  strategy: RepairStrategy;


  summary: string;


  evidence: RepairEvidence[];


  confidence: RepairConfidence;


  approved: boolean;

}
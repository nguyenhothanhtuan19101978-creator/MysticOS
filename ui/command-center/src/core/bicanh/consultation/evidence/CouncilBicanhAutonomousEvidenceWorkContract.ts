import type {
  SecurityContext,
} from "../../../security/context/SecurityContextTypes";


import type {
  CouncilBicanhEvidenceDecisionContext,
} from "./CouncilBicanhEvidenceDecisionContextContract";


import type {
  CouncilDecisionContextWorkingMemoryEntry,
} from "../memory/CouncilDecisionContextWorkingMemoryContract";


import type {
  CouncilBicanhAutonomousEvidenceWorkLifecycle,
} from "./CouncilBicanhAutonomousEvidenceWorkLifecycleContract";


import type {
  CouncilBicanhEvidenceContentResponse,
} from "./CouncilBicanhEvidenceContentContract";


import type {
  CouncilEvidenceAuthorityEvaluation,
} from "./CouncilEvidenceAuthorityEvaluatorContract";

import type {
  RealityInspectionReport,
} from "../../../ui/mystic-eyes/reality-inspection/report/RealityInspectionReport";

export interface CouncilBicanhAutonomousEvidenceWorkRequest {

  readonly workId:
    string;

  readonly objective:
    string;

  readonly requester:
    string;

  readonly checkpoint:
    string;

  readonly question:
    string;

  readonly resource?:
    string;
  readonly realityInspection?:
    RealityInspectionReport | null;

  readonly securityContext:
    SecurityContext;

  readonly assertExecutionLease?: () => void;
}


export interface CouncilBicanhAutonomousEvidenceWorkResponse {

  readonly kind:
    "COUNCIL_BICANH_AUTONOMOUS_EVIDENCE_WORK";

  readonly workId:
    string;

  readonly objective:
    string;

  readonly checkpoint:
    string;

  readonly assessment:
    CouncilBicanhEvidenceDecisionContext["assessment"];

  readonly severity:
    CouncilBicanhEvidenceDecisionContext["severity"];

  readonly decisionReady:
    boolean;

  readonly evidenceAvailable:
    boolean;

  readonly authority?:
    CouncilEvidenceAuthorityEvaluation;

  readonly remembered:
    boolean;

  readonly decisionContext:
    CouncilBicanhEvidenceDecisionContext;

  readonly workingMemoryEntry:
    CouncilDecisionContextWorkingMemoryEntry;

  readonly evidenceContent:
    CouncilBicanhEvidenceContentResponse | null;

  readonly fileEvidenceContent:
    string | null;

  readonly summary:
    string;

  readonly lifecycle:
    CouncilBicanhAutonomousEvidenceWorkLifecycle;

  readonly createdAt:
    string;
}
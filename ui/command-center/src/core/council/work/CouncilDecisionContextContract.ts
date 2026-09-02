import type {
  CouncilBicanhEvidenceDecisionContext,
} from "../../bicanh/consultation/evidence/CouncilBicanhEvidenceDecisionContextContract";

import type {
  RealityInspectionReport,
} from "../../ui/mystic-eyes/reality-inspection/report/RealityInspectionReport";

export interface CouncilDecisionContext {

  readonly kind:
    "COUNCIL_DECISION_CONTEXT";

  readonly evidence:
    CouncilBicanhEvidenceDecisionContext;

  /**
   * Runtime Reality inspection produced through
   * the Council → Consultation Channel boundary.
   *
   * This is intentionally NOT part of the Evidence Bundle.
   */
  readonly realityInspection:
    RealityInspectionReport
    | null;

  /**
   * Whether a Reality inspection result is available
   * for this Council iteration.
   */
  readonly realityInspectionAvailable:
    boolean;

  /**
   * Effective Council-level readiness.
   *
   * This MUST NOT become true merely because an inspection
   * executed successfully. The canonical evidence decision
   * context remains authoritative for decision readiness.
   */
  readonly decisionReady:
    boolean;

  readonly createdAt:
    string;
}


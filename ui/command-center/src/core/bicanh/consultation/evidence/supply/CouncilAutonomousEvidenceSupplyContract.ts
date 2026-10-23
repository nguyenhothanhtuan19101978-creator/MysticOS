import type {
  SecurityContext,
} from "../../../../security/context/SecurityContextTypes";


export const COUNCIL_AUTONOMOUS_EVIDENCE_SUPPLY_QUERY =
  "COUNCIL_AUTONOMOUS_EVIDENCE_SUPPLY" as const;


export type EvidenceSupplyAvailability =
  | "AVAILABLE"
  | "UNAVAILABLE";


export type EvidenceSupplyGrounding =
  | "GROUNDED"
  | "UNGROUNDED";


export interface CouncilAutonomousEvidenceSupplyRequest {

  readonly requester:
    string;

  readonly checkpoint:
    string;

  readonly workId:
    string;

  readonly question:
    string;

  readonly resource?:
    string;

  readonly securityContext:
    SecurityContext;

}


export interface CouncilAutonomousEvidenceSupplyReference {

  readonly kind:
    "QUERY";

  readonly reference:
    string;

  readonly description:
    string;

}


export interface CouncilAutonomousEvidenceSupplyResponse {

  readonly kind:
    "COUNCIL_AUTONOMOUS_EVIDENCE_SUPPLY_RESPONSE";

  readonly source:
    "BICANH";

  readonly capability:
    "COUNCIL_AUTONOMOUS_EVIDENCE_SUPPLY";

  readonly accepted:
    boolean;

  readonly availability:
    EvidenceSupplyAvailability;

  readonly grounding:
    EvidenceSupplyGrounding;

  readonly workId:
    string;

  readonly question:
    string;

  readonly evidence:
    unknown | null;

  readonly references:
    readonly CouncilAutonomousEvidenceSupplyReference[];

  readonly reason?:
    string;

  readonly suppliedAt:
    string;

}


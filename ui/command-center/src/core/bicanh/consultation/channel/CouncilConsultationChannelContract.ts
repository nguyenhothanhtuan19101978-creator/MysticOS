import type {
  BicanhQuestionKind,
  BicanhConsultationResponse,
} from "../BicanhConsultationContract";

import type {
  SecurityContext,
} from "../../../security/context/SecurityContextTypes";

import type {
  SecurityEnforcementResult,
} from "../../../security/enforcement/SecurityEnforcementTypes";

import type {
  CouncilEvidenceRequest,
} from "../evidence/CouncilEvidenceRequestContract";

import type {
  CouncilEvidenceResponse,
} from "../evidence/CouncilEvidenceResponseContract";

import type {
  CouncilBicanhAutonomousEvidenceWorkRequest,
  CouncilBicanhAutonomousEvidenceWorkResponse,
} from "../evidence/CouncilBicanhAutonomousEvidenceWorkContract";

import type {
  CouncilBicanhAutonomousEvidenceWorkProvenance,
  CouncilBicanhAutonomousEvidenceWorkProvenanceRequest,
} from "../evidence/CouncilBicanhAutonomousEvidenceWorkProvenanceContract";


/*
 * ============================================================
 * COUNCIL AUTONOMOUS EVIDENCE WORK
 *
 * MCK-BI-CANH-CONSULTATION-015
 *
 * Council Work / Objective MUST enter Bí Cảnh through
 * the Council Consultation Channel.
 *
 * Council does not acquire evidence directly.
 * Bí Cảnh is the evidence acquisition substrate.
 * ============================================================
 */

export interface CouncilAutonomousEvidenceWorkChannelRequest
  extends CouncilBicanhAutonomousEvidenceWorkRequest {

  readonly securityContext:
    SecurityContext | null;

}


export interface CouncilAutonomousEvidenceWorkChannelResponse {

  readonly work:
    CouncilBicanhAutonomousEvidenceWorkResponse;

  readonly security:
    SecurityEnforcementResult;

}


export const COUNCIL_AUTONOMOUS_EVIDENCE_WORK_QUERY =
  "bicanh.council.autonomous-evidence-work";


/*
 * ============================================================
 * COUNCIL AUTONOMOUS EVIDENCE WORK PROVENANCE
 *
 * Council
 *   ↓
 * Consultation Channel
 *   ↓
 * Autonomous Evidence Work Provenance
 *   ↓
 * Bí Cảnh evidence substrate
 * ============================================================
 */

export interface CouncilAutonomousEvidenceWorkProvenanceChannelRequest
  extends CouncilBicanhAutonomousEvidenceWorkProvenanceRequest {

  readonly securityContext:
    SecurityContext | null;

}


export interface CouncilAutonomousEvidenceWorkProvenanceChannelResponse {

  readonly provenance:
    CouncilBicanhAutonomousEvidenceWorkProvenance;

  readonly security:
    SecurityEnforcementResult;

}


export const COUNCIL_AUTONOMOUS_EVIDENCE_WORK_PROVENANCE_QUERY =
  "bicanh.council.autonomous-evidence-work.provenance";


/*
 * ============================================================
 * COUNCIL EVIDENCE REQUEST / RESPONSE
 *
 * MCK-BI-CANH-CONSULTATION-015
 *
 * Council
 *   ↓
 * Evidence Request
 *   ↓
 * Bí Cảnh
 *   ↓
 * Evidence Response
 *
 * This remains the official evidence request boundary.
 * ============================================================
 */

export interface CouncilEvidenceRequestChannelRequest
  extends CouncilEvidenceRequest {

  readonly securityContext:
    SecurityContext | null;

}


export interface CouncilEvidenceRequestChannelResponse
  extends CouncilEvidenceResponse {

  readonly security:
    SecurityEnforcementResult;

}


export const COUNCIL_EVIDENCE_REQUEST_QUERY =
  "bicanh.council.evidence.request";


/*
 * ============================================================
 * STANDARD COUNCIL ↔ BÍ CẢNH CONSULTATION
 * ============================================================
 */

export interface CouncilConsultationChannelRequest {

  readonly requester:
    string;

  readonly question:
    string;

  readonly kind:
    BicanhQuestionKind;

  readonly resource?:
    string;

  readonly securityContext:
    SecurityContext | null;

}


export interface CouncilConsultationChannelResponse {

  readonly channel:
    "COUNCIL_BICANH_CONSULTATION";

  readonly accepted:
    boolean;

  readonly requester:
    string;

  readonly question:
    string;

  readonly security:
    SecurityEnforcementResult;

  readonly consultation:
    BicanhConsultationResponse;

  readonly respondedAt:
    string;

}


export const COUNCIL_BICANH_CONSULTATION_QUERY =
  "bicanh.council.consultation.query";
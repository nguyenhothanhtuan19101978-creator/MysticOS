import type {
  CouncilEvidenceNeed,
} from "./CouncilEvidenceNeedContract";

import type {
  CouncilEvidenceRequest,
} from "./CouncilEvidenceRequestContract";

import type {
  CouncilEvidenceResponse,
} from "./CouncilEvidenceResponseContract";

import type {
  CouncilBicanhEvidenceBundle,
} from "../../evidence/bundle/CouncilBicanhEvidenceBundleContract";

import type {
  SecurityContext,
} from "../../../security/context/SecurityContextTypes";


export interface CouncilAutonomousEvidenceAcquisitionInput {

  readonly requester:
    string;

  readonly workId:
    string;

  readonly objective:
    string;

  readonly question:
    string;

  readonly checkpoint:
    string;

  readonly resource?:
    string;

  readonly securityContext:
    SecurityContext;

  readonly assertExecutionLease?: () => void;

  /**
   * Authoritative evidence state already known
   * by the current Council work context.
   *
   * undefined means that Council has not been
   * supplied with an authoritative evidence state.
   */
  readonly evidenceAvailable?:
    boolean;

  readonly evidenceComplete?:
    boolean;
}


export interface CouncilAutonomousEvidenceAcquisitionResult {

  readonly need:
    CouncilEvidenceNeed;

  readonly request:
    CouncilEvidenceRequest | null;

  readonly response:
    CouncilEvidenceResponse | null;

  readonly acquired:
    boolean;

  readonly available:
    boolean;

  readonly bundle:
    CouncilBicanhEvidenceBundle | null;
}
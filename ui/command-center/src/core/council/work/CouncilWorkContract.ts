import type {
  CouncilDailyWorkRequest,
  CouncilDailyWorkResponse,
} from "../../bicanh/consultation/daily/CouncilDailyWorkContract";

import type {
  SecurityContext,
} from "../../security/context/SecurityContextTypes";

import type {
  RealityInspectionReport,
} from "../../ui/mystic-eyes/reality-inspection/report/RealityInspectionReport";

import type { CouncilWorkIntentClaim } from "./CouncilWorkIntentSource";



export interface CouncilWorkRequest {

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

  /** Root identity preserved when an interrupted checkpoint is re-queued. */
  readonly rootWorkId?: string;

  readonly realityInspection?:
  RealityInspectionReport;
    
  readonly securityContext:
    SecurityContext;

  readonly maxIterations?:
    number;

  /** Throws when the durable queue lease is no longer owned by this worker. */
  readonly assertExecutionLease?: () => void;

  /** Durable identity of the queue claim authorizing this execution. */
  readonly intentClaim?: CouncilWorkIntentClaim;

}


export interface CouncilWorkContinuation {

  readonly sourceWorkId:
    string;

  readonly sourceNextWorkId:
    string;

  readonly action:
  "ACQUIRE-EVIDENCE"
  | "VERIFY-EVIDENCE-AUTHORITY"
  | "INSPECT-REALITY"
  | "COMPLETE-DECISION-CONTEXT";

  readonly request:
    CouncilDailyWorkRequest;

}


export type CouncilWorkStatus =
  | "COMPLETED"
  | "BLOCKED"
  | "MAX_ITERATIONS";


export interface CouncilWorkIteration {

  readonly index:
    number;

  readonly request:
    CouncilDailyWorkRequest;

  readonly response:
    CouncilDailyWorkResponse;

  readonly continuation:
    CouncilWorkContinuation | null;

}


export interface CouncilWorkFailure {

  readonly code:
    | "DAILY_WORK_FAILED"
    | "CONTINUATION_FAILED";

  readonly message:
    string;

  readonly iterationIndex:
    number;

}


export interface CouncilWorkResult {

  readonly kind:
    "COUNCIL_WORK";

  readonly workId:
    string;

  readonly status:
    CouncilWorkStatus;

  readonly iterations:
    CouncilWorkIteration[];

  readonly finalResponse:
    CouncilDailyWorkResponse
    | null;

  readonly failure?:
    CouncilWorkFailure;

}
export type CouncilWorkLifecycleState =
  | "PENDING"
  | "ACTIVE"
  | "WAITING_FOR_FOUNDER"
  | "COMPLETED"
  | "BLOCKED";

export type CouncilWorkAction =
  | {
      readonly type: "START";
    }
  | {
      readonly type: "REQUEST_FOUNDER_ACTION";
    }
  | {
      readonly type: "COMPLETE";
    }
  | {
      readonly type: "BLOCK";
      readonly reason: string;
    }
  | {
      readonly type: "REOPEN";
    };

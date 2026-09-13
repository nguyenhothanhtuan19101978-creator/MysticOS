import type {
  CouncilDailyWorkRequest,
  CouncilDailyWorkResponse,
} from "../../bicanh/consultation/daily/CouncilDailyWorkContract";

import type {
  SecurityContext,
} from "../../security/context/SecurityContextTypes";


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

  readonly securityContext:
    SecurityContext;

  readonly maxIterations?:
    number;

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
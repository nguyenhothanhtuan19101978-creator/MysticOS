import type {
  SecurityContext,
} from "../../../security/context/SecurityContextTypes";


export type CouncilChallengeType =
  | "HOW"
  | "WHERE"
  | "WHY"
  | "EVIDENCE"
  | "VALIDATION";


export type CouncilChallengeStatus =
  | "OPEN"
  | "ANSWERED"
  | "VERIFIED"
  | "REJECTED";


export interface CouncilChallengeRequest {

  readonly memberId: string;

  readonly question: string;

  readonly type: CouncilChallengeType;

  readonly securityContext:
    SecurityContext;

}


export interface CouncilChallengeResponse {

  readonly challengeId:
    string;

  readonly status:
    CouncilChallengeStatus;

  readonly answer:
    string;

  readonly evidence:
    readonly string[];

  readonly createdAt:
    string;

}
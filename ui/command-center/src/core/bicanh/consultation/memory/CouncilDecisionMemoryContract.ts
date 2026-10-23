export type CouncilDecisionMemoryStatus =
  | "PROPOSED"
  | "ANSWERED"
  | "VERIFIED"
  | "ACCEPTED";


export interface CouncilDecisionMemoryRecord {

  readonly id: string;


  readonly memberId: string;


  readonly question: string;


  readonly answer: string;


  readonly evidence: readonly string[];


  readonly status:
    CouncilDecisionMemoryStatus;


  readonly createdAt: string;

}
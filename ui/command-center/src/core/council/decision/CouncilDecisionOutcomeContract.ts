export type CouncilDecisionOutcomeStatus =
  | "DECIDED";


export interface CouncilDecisionOutcome {

  readonly decisionId:
    string;

  readonly requester:
    string;

  readonly question:
    string;

  readonly answer:
    string;

  readonly evidence:
    readonly string[];

  readonly status:
    CouncilDecisionOutcomeStatus;

  readonly createdAt:
    string;
}

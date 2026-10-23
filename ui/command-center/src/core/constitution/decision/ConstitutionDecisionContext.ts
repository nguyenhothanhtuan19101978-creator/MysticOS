export interface ConstitutionDecisionContext {
    intent: string;

    requester: string;

    domain: string;

    requestedAction: string;

    evidence?: unknown;
}
import type {
    ThreatSignal
} from "../events/ThreatSignalTypes";


export type GovernanceReviewStatus =
    | "PENDING"
    | "REVIEWED"
    | "CLOSED";


export interface ThreatGovernanceReviewScope {

    capability:
        string;

    resource:
        string;

}


export interface ThreatGovernanceReviewRequest {

    id:
        string;

    signal:
        ThreatSignal;

    status:
        GovernanceReviewStatus;

    createdAt:
        number;

    scope:
        ThreatGovernanceReviewScope;

}
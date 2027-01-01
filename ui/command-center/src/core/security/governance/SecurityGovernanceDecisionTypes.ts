import type {
    ThreatGovernanceReviewRequest
} from "./ThreatGovernanceReviewTypes";

export type DeepReadonly<T> =
    T extends readonly (infer Item)[]
        ? readonly DeepReadonly<Item>[]
        : T extends object
            ? { readonly [Key in keyof T]: DeepReadonly<T[Key]> }
            : T;

export interface SecurityGovernanceDecisionScope {
    readonly capability: string;
    readonly resource: string;
}

export type SecurityDecisionStatus =
    | "APPROVED"
    | "REJECTED"
    | "DEFERRED";

export interface SecurityGovernanceDecision {
    readonly id: string;
    readonly reviewRequest: DeepReadonly<ThreatGovernanceReviewRequest>;
    readonly scope: DeepReadonly<SecurityGovernanceDecisionScope>;
    readonly status: SecurityDecisionStatus;
    readonly rationale: string;
    readonly decidedAt: number;
}

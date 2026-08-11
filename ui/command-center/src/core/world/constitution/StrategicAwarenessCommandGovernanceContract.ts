export type StrategicAwarenessGovernanceStatus =
    | "PENDING"
    | "APPROVED"
    | "REJECTED"
    | "BLOCKED";


export type StrategicAwarenessGovernanceDecision =
    | "ALLOW"
    | "DENY"
    | "REVIEW";


export interface StrategicAwarenessGovernanceEvidenceReference {

    readonly evidenceId:string;

    readonly commandId:string;

    readonly timestamp:number;

}


export interface StrategicAwarenessCommandGovernanceResult {

    readonly governanceId:string;

    readonly status:
        StrategicAwarenessGovernanceStatus;


    readonly decision:
        StrategicAwarenessGovernanceDecision;


    readonly evidence:
        StrategicAwarenessGovernanceEvidenceReference;


    readonly reason:string;


    readonly timestamp:number;

}


export interface StrategicAwarenessCommandGovernanceGate {

    evaluate(
        evidence:
        StrategicAwarenessGovernanceEvidenceReference
    ):
        StrategicAwarenessCommandGovernanceResult;

}

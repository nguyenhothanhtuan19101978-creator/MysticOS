import type {
    SecurityCapability,
    SecurityContext
} from "../context/SecurityContextTypes";


export interface SecurityEnforcementRequest {

    context:
        SecurityContext | null;

    capability:
        SecurityCapability;

    resource:
        string;

    governanceDecisionId?:
        string;

}


export interface SecurityEnforcementResult {

    allowed:
        boolean;

    reason:
        string;

    capability:
        SecurityCapability;

    resource:
        string;

    contextId:
        string | null;

    identityId:
        string | null;

    governanceDecisionId:
        string | null;

    timestamp:
        number;

    stage:
        | "INTEGRITY"
        | "CAPABILITY"
        | "GOVERNANCE";

}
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

    timestamp:
        number;

    stage:
    | "INTEGRITY"
    | "CAPABILITY"
    | "GOVERNANCE";

}

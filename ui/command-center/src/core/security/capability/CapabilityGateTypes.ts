import type {
    SecurityCapability,
    SecurityContext
} from "../context/SecurityContextTypes";


export interface CapabilityGateRequest {

    context:
        SecurityContext | null;

    capability:
        SecurityCapability;

    resource:
        string;

}


export interface CapabilityGateResult {

    allowed:
        boolean;

    capability:
        SecurityCapability;

    resource:
        string;

    reason:
        string;

    contextId:
        string | null;

    identityId:
        string | null;

    timestamp:
        number;

}
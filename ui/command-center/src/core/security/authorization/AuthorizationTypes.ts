import type {
    SecurityCapability,
    SecurityContext
} from "../context/SecurityContextTypes";


export interface AuthorizationRequest {

    context: SecurityContext;

    capability: SecurityCapability;

    resource: string;

}


export interface AuthorizationResult {

    allowed: boolean;

    capability: SecurityCapability;

    resource: string;

    reason: string;

    timestamp: number;

}
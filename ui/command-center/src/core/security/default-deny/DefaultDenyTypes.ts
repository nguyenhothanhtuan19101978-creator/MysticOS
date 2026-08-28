import type {
    SecurityCapability,
    SecurityContext
} from "../context/SecurityContextTypes";

export interface DefaultDenyRequest {

    context: SecurityContext | null;

    capability: SecurityCapability;

    resource: string;

}

export interface DefaultDenyResult {

    allowed: boolean;

    reason: string;

    capability: SecurityCapability;

    resource: string;

    timestamp: number;

}

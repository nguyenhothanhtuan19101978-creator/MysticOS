import type {
    SecurityContext
} from "../context/SecurityContextTypes";


export type RevocationTarget =
    | "CONTEXT"
    | "SESSION"
    | "IDENTITY";


export interface RevocationRequest {

    context: SecurityContext;

    target: RevocationTarget;

    reason: string;

}


export interface RevocationResult {

    revoked: boolean;

    target: RevocationTarget;

    contextId: string;

    reason: string;

    timestamp: number;

}
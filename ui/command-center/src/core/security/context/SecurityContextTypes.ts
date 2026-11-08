import type {
    IdentityContext,
} from "../identity/IdentityTypes";


export type AuthenticationStatus =
    | "AUTHENTICATED"
    | "UNAUTHENTICATED"
    | "EXPIRED"
    | "REVOKED";


export type SecurityContextStatus =
    | "VALID"
    | "INVALID"
    | "REVOKED"
    | "EXPIRED";


export type SecurityCapability =
    | "IDENTITY_READ"
    | "MEMORY_READ"
    | "EVIDENCE_READ"
    | "KNOWLEDGE_READ"
    | "COMMAND_EXECUTE"
    | "MACHINE_INTERVENTION"
    | "ADVISORY_INVOKE"
    | "REALITY_OPERATION_RECOVERY_REVIEW";


export interface SecurityAuthenticationState {

    status:
        AuthenticationStatus;

    provider:
        string;

    authenticatedAt:
        number | null;

}


export interface SecuritySessionState {

    sessionId:
        string | null;

    status:
        | "ACTIVE"
        | "INACTIVE"
        | "REVOKED"
        | "EXPIRED";

    createdAt:
        number | null;

    lastActiveAt:
        number | null;

}


export interface SecurityAuthorizationState {

    capabilities:
        SecurityCapability[];

}


export interface SecurityEvidenceState {

    verificationId:
        string | null;

    evidenceIds:
        string[];

}


export interface SecurityContext {

    contextId:
        string;

    identity:
        IdentityContext | null;

    authentication:
        SecurityAuthenticationState;

    session:
        SecuritySessionState;

    authorization:
        SecurityAuthorizationState;

    evidence:
        SecurityEvidenceState;

    status:
        SecurityContextStatus;

    createdAt:
        number;

    updatedAt:
        number;

}

export type SecurityEvidenceEventType =
    | "IDENTITY_VERIFIED"
    | "AUTHENTICATION_SUCCEEDED"
    | "AUTHENTICATION_FAILED"
    | "AUTHORIZATION_GRANTED"
    | "AUTHORIZATION_DENIED"
    | "SECURITY_CONTEXT_REVOKED";


export interface SecurityEvidenceRecord {

    evidenceId: string;

    eventType: SecurityEvidenceEventType;

    contextId: string;

    identityId: string | null;

    provider: string | null;

    capability: string | null;

    resource: string | null;

    reason: string;

    timestamp: number;

}
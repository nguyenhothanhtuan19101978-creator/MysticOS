import type {
    SecurityCapability,
    SecurityContext
} from "../context/SecurityContextTypes";


export type ProtectedDataClassification =
    | "PUBLIC"
    | "INTERNAL"
    | "SENSITIVE"
    | "SECRET";


export interface ProtectedDataRecord {

    id: string;

    classification: ProtectedDataClassification;

    ownerIdentityId: string;

    data: string;

    encrypted: boolean;

    createdAt: number;

    updatedAt: number;

}


export interface ProtectedDataAccessRequest {

    context: SecurityContext;

    contextId: string;

    identityId: string;

    capability: SecurityCapability;

    recordId: string;

}


export interface ProtectedDataAccessResult {

    allowed: boolean;

    record: ProtectedDataRecord | null;

    reason: string;

    timestamp: number;

}

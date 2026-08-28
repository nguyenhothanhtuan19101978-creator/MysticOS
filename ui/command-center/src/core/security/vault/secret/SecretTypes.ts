export type SecretClassification =
    | "AUTHENTICATION"
    | "RECOVERY"
    | "SYSTEM"
    | "FOUNDER";


export interface SecretRecord {

    id: string;

    ownerIdentityId: string;

    classification: SecretClassification;

    ciphertext: string;

    createdAt: number;

    updatedAt: number;

}


export interface SecretStoreRequest {

    contextId: string;

    identityId: string;

    classification: SecretClassification;

    plaintext: string;

}


export interface SecretReadRequest {

    contextId: string;

    identityId: string;

    secretId: string;

}


export interface SecretAccessResult {

    allowed: boolean;

    secretId: string | null;

    plaintext: string | null;

    reason: string;

    timestamp: number;

}
export type {
    ProtectedDataClassification,
    ProtectedDataRecord,
    ProtectedDataAccessRequest,
    ProtectedDataAccessResult
} from "./ProtectedDataVaultTypes";


export {
    ProtectedDataVault,
    protectedDataVault
} from "./ProtectedDataVault";

export {
    SecretEncryptionService,
    secretEncryptionService,
    SecretIsolationService,
    secretIsolationService
} from "./secret";


export type {
    SecretClassification,
    SecretRecord,
    SecretStoreRequest,
    SecretReadRequest,
    SecretAccessResult,
    SecretEncryptionBoundary
} from "./secret";
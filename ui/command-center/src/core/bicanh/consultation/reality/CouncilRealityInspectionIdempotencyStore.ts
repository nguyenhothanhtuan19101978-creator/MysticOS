import type { BrowserRealityProofArtifact } from "../../evidence/artifact/BrowserRealityProofArtifactContract.js";

/**
 * Storage boundary for operation-keyed Reality Inspection results.
 *
 * Implementations must atomically reserve an operation identity, never invoke
 * the producer for an existing identity, and return only a committed result.
 * Implementations must fail closed when the previous outcome is uncertain.
 */
export interface CouncilRealityInspectionIdempotencyStore {
  execute(
    operationId: string,
    produce: () => Promise<BrowserRealityProofArtifact>,
  ): Promise<{ artifact: BrowserRealityProofArtifact; replayed: boolean }>;
}

export type CouncilRealityInspectionIdempotencyErrorCode =
  | "COUNCIL_REALITY_OPERATION_OUTCOME_UNKNOWN"
  | "COUNCIL_REALITY_IDEMPOTENCY_STORE_UNAVAILABLE"
  | "COUNCIL_REALITY_IDEMPOTENCY_STORE_CORRUPT";

export class CouncilRealityInspectionIdempotencyError extends Error {
  readonly code: CouncilRealityInspectionIdempotencyErrorCode;

  constructor(
    code: CouncilRealityInspectionIdempotencyErrorCode,
    message: string,
  ) {
    super(message);
    this.name = "CouncilRealityInspectionIdempotencyError";
    this.code = code;
  }
}

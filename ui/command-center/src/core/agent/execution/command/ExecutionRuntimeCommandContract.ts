/**
 * MCK-100.9.1
 *
 * Agent Execution Runtime Command Contract v0.1
 *
 * Defines the stable command boundary between
 * Agent Command Layer and Execution Runtime.
 */

export type ExecutionRuntimeCommandType =
  | "EXECUTE_RUNTIME_ACTION"
  | "INSPECT_RUNTIME_STATE"
  | "QUERY_RUNTIME_EVIDENCE";

export interface ExecutionRuntimeCommandRequest {
  commandId: string;

  type: ExecutionRuntimeCommandType;

  /**
   * Runtime target identifier.
   */
  runtimeId?: string;

  /**
   * Optional execution payload.
   */
  payload?: Record<string, unknown>;

  /**
   * Request origin.
   */
  source: string;

  /**
   * Governance trace.
   */
  correlationId: string;
}

export interface ExecutionRuntimeCommandEvidence {
  evidenceId: string;

  createdAt: string;

  status:
    | "SUCCESS"
    | "FAILED"
    | "BLOCKED"
    | "PENDING";

  summary: string;

  metadata?: Record<string, unknown>;
}

export interface ExecutionRuntimeCommandResult {
  commandId: string;

  accepted: boolean;

  status:
    | "SUCCESS"
    | "FAILED"
    | "BLOCKED"
    | "PENDING";

  evidence?: ExecutionRuntimeCommandEvidence;

  error?: {
    code: string;
    message: string;
  };
}

export interface ExecutionRuntimeCommandHandler {
  execute(
    request: ExecutionRuntimeCommandRequest
  ): Promise<ExecutionRuntimeCommandResult>;
}
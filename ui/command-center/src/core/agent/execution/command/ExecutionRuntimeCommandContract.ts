/**
 * MCK-100.9.1
 *
 * Agent Execution Runtime Command Contract v0.1
 *
 * Defines the stable command boundary between
 * Agent Command Layer and Execution Runtime.
 *
 * Security note:
 *
 * Identity is NEVER supplied by the caller.
 *
 * The authoritative SecurityContext is resolved by
 * SecurityContextManager inside the security-bound provider.
 *
 * governanceDecisionId is only a governance reference.
 * It is NOT an identity and MUST NOT be treated as authorization
 * by the caller or bridge.
 */

export type ExecutionRuntimeCommandType =
  | "EXECUTE_RUNTIME_ACTION"
  | "INSPECT_RUNTIME_STATE"
  | "QUERY_RUNTIME_EVIDENCE";


export interface ExecutionRuntimeCommandRequest {

  commandId:
    string;

  type:
    ExecutionRuntimeCommandType;

  /**
   * Runtime target identifier.
   */
  runtimeId?:
    string;

  /**
   * Optional execution payload.
   */
  payload?:
    Record<string, unknown>;

  /**
   * Request origin.
   *
   * This is provenance metadata only.
   * It is NOT a security identity.
   */
  source:
    string;

  /**
   * Governance decision reference.
   *
   * This value may identify a previously created
   * Founder governance decision.
   *
   * It MUST NOT be interpreted as identity or
   * authorization by the caller.
   *
   * SecurityEnforcementChain remains authoritative.
   */
  governanceDecisionId?:
    string;

  /**
   * Governance / execution trace.
   */
  correlationId:
    string;
}


export interface ExecutionRuntimeCommandEvidence {

  evidenceId:
    string;

  createdAt:
    string;

  status:
    | "SUCCESS"
    | "FAILED"
    | "BLOCKED"
    | "PENDING";

  summary:
    string;

  metadata?:
    Record<string, unknown>;
}


export interface ExecutionRuntimeCommandResult {

  commandId:
    string;

  accepted:
    boolean;

  status:
    | "SUCCESS"
    | "FAILED"
    | "BLOCKED"
    | "PENDING";

  evidence?:
    ExecutionRuntimeCommandEvidence;

  error?: {

    code:
      string;

    message:
      string;

    /**
     * Governance decision created by the
     * security enforcement boundary.
     *
     * Present when execution is deferred
     * pending Founder governance.
     */
    governanceDecisionId?:
      string;

  };

}


export interface ExecutionRuntimeCommandHandler {

  execute(
    request:
      ExecutionRuntimeCommandRequest
  ):
    Promise<ExecutionRuntimeCommandResult>;

}
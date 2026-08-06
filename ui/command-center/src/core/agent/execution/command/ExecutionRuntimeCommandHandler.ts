/**
 * MCK-100.9.2
 *
 * Execution Runtime Command Handler v0.1
 *
 * Handles execution runtime commands at the
 * Agent Command boundary.
 */

import type {
  ExecutionRuntimeCommandHandler as ICommandHandler,
  ExecutionRuntimeCommandRequest,
  ExecutionRuntimeCommandResult,
} from "./ExecutionRuntimeCommandContract";

export class ExecutionRuntimeCommandHandler
  implements ICommandHandler
{
  async execute(
    request: ExecutionRuntimeCommandRequest,
  ): Promise<ExecutionRuntimeCommandResult> {
    const validation = this.validate(request);

    if (!validation.valid) {
      return {
        commandId: request.commandId,
        accepted: false,
        status: "BLOCKED",
        error: {
          code: "INVALID_COMMAND_REQUEST",
          message: validation.message,
        },
      };
    }

    return {
      commandId: request.commandId,
      accepted: true,
      status: "PENDING",
      evidence: {
        evidenceId: `execution-command-${request.commandId}`,
        createdAt: new Date().toISOString(),
        status: "PENDING",
        summary:
          "Execution runtime command accepted and awaiting runtime bridge processing.",
        metadata: {
          commandType: request.type,
          runtimeId: request.runtimeId,
          source: request.source,
          correlationId: request.correlationId,
        },
      },
    };
  }

  private validate(
    request: ExecutionRuntimeCommandRequest,
  ): {
    valid: boolean;
    message?: string;
  } {
    if (!request.commandId) {
      return {
        valid: false,
        message: "Command id is required.",
      };
    }

    if (!request.type) {
      return {
        valid: false,
        message: "Command type is required.",
      };
    }

    if (!request.source) {
      return {
        valid: false,
        message: "Command source is required.",
      };
    }

    if (!request.correlationId) {
      return {
        valid: false,
        message: "Correlation id is required.",
      };
    }

    return {
      valid: true,
    };
  }
}
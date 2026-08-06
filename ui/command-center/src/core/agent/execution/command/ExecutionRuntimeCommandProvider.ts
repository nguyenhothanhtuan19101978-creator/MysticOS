/**
 * MCK-100.9.3
 *
 * Execution Runtime Command Provider v0.1
 *
 * Provides command access from Command Center
 * into Execution Runtime Command Handler.
 */

import type {
  ExecutionRuntimeCommandRequest,
  ExecutionRuntimeCommandResult,
} from "./ExecutionRuntimeCommandContract";

import {
  ExecutionRuntimeCommandHandler,
} from "./ExecutionRuntimeCommandHandler";

export interface ExecutionRuntimeCommandProviderContract {
  execute(
    request: ExecutionRuntimeCommandRequest,
  ): Promise<ExecutionRuntimeCommandResult>;
}

export class ExecutionRuntimeCommandProvider
  implements ExecutionRuntimeCommandProviderContract
{
  constructor(
    private readonly handler: ExecutionRuntimeCommandHandler,
  ) {}

  async execute(
    request: ExecutionRuntimeCommandRequest,
  ): Promise<ExecutionRuntimeCommandResult> {
    return this.handler.execute(request);
  }
}
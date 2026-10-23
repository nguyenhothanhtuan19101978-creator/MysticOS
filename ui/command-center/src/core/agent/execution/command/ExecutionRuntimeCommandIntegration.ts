/**
 * MCK-100.9.6
 *
 * Execution Runtime Command Integration Wiring v0.1
 *
 * Composition layer for Agent Execution Runtime Command pipeline.
 */

import type {
  ExecutionRuntimeCommandRequest,
  ExecutionRuntimeCommandResult,
} from "./ExecutionRuntimeCommandContract";

import {
  ExecutionRuntimeCommandFactory,
} from "./ExecutionRuntimeCommandFactory";

import {
  ExecutionRuntimeCommandProvider,
} from "./ExecutionRuntimeCommandProvider";


export class ExecutionRuntimeCommandIntegration {
  private readonly provider: ExecutionRuntimeCommandProvider;

  constructor() {
    this.provider =
      ExecutionRuntimeCommandFactory.create();
  }

  async execute(
    request: ExecutionRuntimeCommandRequest,
  ): Promise<ExecutionRuntimeCommandResult> {
    return this.provider.execute(request);
  }
}
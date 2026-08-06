/**
 * MCK-100.9.4
 *
 * Execution Runtime Command Factory v0.1
 *
 * Creates Execution Runtime Command dependencies
 * without exposing internal implementations.
 */

import {
  ExecutionRuntimeCommandHandler,
} from "./ExecutionRuntimeCommandHandler";

import {
  ExecutionRuntimeCommandProvider,
} from "./ExecutionRuntimeCommandProvider";

export class ExecutionRuntimeCommandFactory {
  static create(): ExecutionRuntimeCommandProvider {
    const handler =
      new ExecutionRuntimeCommandHandler();

    return new ExecutionRuntimeCommandProvider(
      handler,
    );
  }
}
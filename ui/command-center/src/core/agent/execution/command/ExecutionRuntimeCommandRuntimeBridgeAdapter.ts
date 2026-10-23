/**
 * MCK-SECURITY-FOUNDATION-001.18
 *
 * Execution Runtime Command Runtime Bridge Security Boundary
 *
 * The runtime bridge never authorizes execution itself.
 * Every command is delegated to the security-bound
 * ExecutionRuntimeCommandProvider.
 */

import type {
    ExecutionRuntimeCommandRequest,
    ExecutionRuntimeCommandResult,
} from "./ExecutionRuntimeCommandContract";

import {
    ExecutionRuntimeCommandProvider,
} from "./ExecutionRuntimeCommandProvider";

import {
    ExecutionRuntimeCommandHandler,
} from "./ExecutionRuntimeCommandHandler";


export interface ExecutionRuntimeBridge {

    execute(
        request:
            ExecutionRuntimeCommandRequest,
    ):
        Promise<ExecutionRuntimeCommandResult>;

}


export class ExecutionRuntimeCommandRuntimeBridgeAdapter
    implements ExecutionRuntimeBridge
{

    private readonly provider:
        ExecutionRuntimeCommandProvider;


    constructor(
        provider?:
            ExecutionRuntimeCommandProvider,
    ) {

        this.provider =
            provider ??
            new ExecutionRuntimeCommandProvider(
                new ExecutionRuntimeCommandHandler(),
            );

    }


    async execute(
        request:
            ExecutionRuntimeCommandRequest,
    ):
        Promise<ExecutionRuntimeCommandResult> {

        return this.provider.execute(
            request,
        );

    }

}

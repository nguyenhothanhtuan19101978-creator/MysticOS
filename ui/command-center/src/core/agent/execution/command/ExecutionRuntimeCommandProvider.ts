/**
 * MCK-SECURITY-FOUNDATION-001.17
 *
 * Execution Runtime Command Provider
 *
 * Security is enforced before execution handler acceptance.
 *
 * The active SecurityContext is resolved exclusively from
 * SecurityContextManager and is never supplied by the caller.
 *
 * The provider does NOT authorize identity itself.
 * SecurityEnforcementChain is authoritative.
 */

import type {
    ExecutionRuntimeCommandRequest,
    ExecutionRuntimeCommandResult,
} from "./ExecutionRuntimeCommandContract";


import {
    ExecutionRuntimeCommandHandler,
} from "./ExecutionRuntimeCommandHandler";


import {
    executionRuntimeCommandSecurityPolicy,
} from "./ExecutionRuntimeCommandSecurityPolicy";


import {
    securityContextManager,
} from "../../../security/context/SecurityContextManager";


import {
    securityEnforcementChain,
} from "../../../security/enforcement/SecurityEnforcementChain";


export interface ExecutionRuntimeCommandProviderContract {

    execute(
        request:
            ExecutionRuntimeCommandRequest,
    ):
        Promise<ExecutionRuntimeCommandResult>;

}


export class ExecutionRuntimeCommandProvider
    implements ExecutionRuntimeCommandProviderContract
{

    private readonly handler:
        ExecutionRuntimeCommandHandler;


    constructor(
        handler:
            ExecutionRuntimeCommandHandler,
    ) {

        this.handler =
            handler;

    }


    async execute(
        request:
            ExecutionRuntimeCommandRequest,
    ):
        Promise<ExecutionRuntimeCommandResult> {

        const requirement =
            executionRuntimeCommandSecurityPolicy.resolve(
                request.type,
            );


        /*
         * SECURITY BOUNDARY
         *
         * The caller cannot provide the authoritative identity.
         *
         * The only accepted SecurityContext is the active context
         * held by SecurityContextManager.
         */
        const context =
            securityContextManager.getContext();


        const enforcement =
            securityEnforcementChain.enforce({

                context,

                capability:
                    requirement.capability,

                resource:
                    requirement.resource,

                /*
                 * This is only a governance reference.
                 *
                 * SecurityEnforcementChain verifies the actual
                 * decision and its APPROVED state.
                 */
                governanceDecisionId:
                    request.governanceDecisionId,

            });


        if (
            !enforcement.allowed
        ) {

            return {

                commandId:
                    request.commandId,

                accepted:
                    false,

                status:
                    "BLOCKED",

                error: {

                    code:
                        "SECURITY_ENFORCEMENT_DENIED",

                    message:
                        enforcement.reason,

                    governanceDecisionId:
                        enforcement.governanceDecisionId,

                },

            };

        }


        /*
         * Only an allowed command reaches the execution handler.
         */
        return this.handler.execute(
            request,
        );

    }

}
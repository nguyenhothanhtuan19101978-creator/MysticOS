import type {
    RuntimeHealingImpactContract,
    RuntimeHealingImpactLifecycleState
} from "./RuntimeHealingImpactContract";

import type {
    RuntimeObservabilityProvider
} from "../../observability/RuntimeObservabilityProvider";

/**
 * Runtime Healing Impact Lifecycle Coordinator
 *
 * Coordinates lifecycle transitions for a Runtime Healing Impact
 * contract and emits observability events.
 */
export class RuntimeHealingImpactLifecycleCoordinator {

    private observability?:
        RuntimeObservabilityProvider;

    setObservability(
        observability: RuntimeObservabilityProvider
    ): void {

        this.observability =
            observability;

    }

    transition(
        contract: RuntimeHealingImpactContract,
        nextState: RuntimeHealingImpactLifecycleState,
        message: string
    ): RuntimeHealingImpactContract {

        const previousState =
            contract.lifecycle.currentState;

        contract.lifecycle.previousState =
            previousState;

        contract.lifecycle.currentState =
            nextState;

        contract.lifecycle.updatedAt =
            new Date().toISOString();

        contract.events.push({

            id:
                crypto.randomUUID(),

            traceId:
                contract.context.traceId,

            timestamp:
                new Date().toISOString(),

            source:
                "RuntimeHealingImpactLifecycleCoordinator",

            state:
                nextState,

            message,

            payload: {

                previousState,
                nextState

            }

        });

        this.observability?.record({

            id:
                crypto.randomUUID(),

            timestamp:
                new Date().toISOString(),

            type:
                "trace",

            source:
                "RuntimeHealingImpactLifecycleCoordinator",

            traceId:
                contract.context.traceId,

            status:
                nextState === "failed"
                    ? "failure"
                    : "success",

            payload: {

                previousState,
                nextState,
                message

            }

        });

        return contract;

    }

}
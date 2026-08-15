import type {
    MysticOSArchitectObservation
} from "./MysticOSArchitectObservation";

import type {
    MysticOSArchitectReasoning
} from "./MysticOSArchitectReasoning";

import type {
    MysticOSArchitectIndependentContext
} from "./MysticOSArchitectIndependentContext";

export class MysticOSArchitectIndependentReasoningRuntime {

    private readonly contexts =
        new Map<
            string,
            MysticOSArchitectIndependentContext
        >();

    private readonly reasoning =
        new Map<
            string,
            MysticOSArchitectReasoning
        >();

    begin(
        observation:
            MysticOSArchitectObservation
    ):MysticOSArchitectIndependentContext {

        const context:
            MysticOSArchitectIndependentContext = {

            pairId:
                observation.pairId,

            architectId:
                observation.architectId,

            observation,

            priorReasoningVisible:
                false,

            reasoningStartedAt:
                Date.now(),

            sealed:
                false

        };

        this.contexts.set(
            this.key(
                observation.pairId,
                observation.architectId
            ),
            context
        );

        return context;

    }

    reason(
        context:
            MysticOSArchitectIndependentContext,

        hypothesis:string,

        assumptions:string[],

        reasoningSteps:string[],

        confidence:number
    ):MysticOSArchitectReasoning {

        if (
            context.sealed
        ){

            throw new Error(
                "Reasoning context is already sealed."
            );

        }

        if (
            context.priorReasoningVisible
        ){

            throw new Error(
                "Independent reasoning cannot start after prior reasoning exposure."
            );

        }

        const boundedConfidence =
            Math.max(
                0,
                Math.min(
                    100,
                    confidence
                )
            );

        const result:
            MysticOSArchitectReasoning = {

            reasoningId:
                context.architectId +
                "-" +
                context.observation.observationId,

            pairId:
                context.pairId,

            architectId:
                context.architectId,

            observationId:
                context.observation.observationId,

            hypothesis,

            assumptions:[
                ...assumptions
            ],

            reasoning:[
                ...reasoningSteps
            ],

            confidence:
                boundedConfidence,

            generatedAt:
                Date.now(),

            sealed:
                true

        };

        const sealedContext = {

            ...context,

            sealed:
                true

        };

        this.contexts.set(
            this.key(
                context.pairId,
                context.architectId
            ),
            sealedContext
        );

        this.reasoning.set(
            result.reasoningId,
            result
        );

        return result;

    }

    getReasoning(
        reasoningId:string
    ){

        return this.reasoning.get(
            reasoningId
        );

    }

    getContext(
        pairId:string,
        architectId:string
    ){

        return this.contexts.get(
            this.key(
                pairId,
                architectId
            )
        );

    }

    exposeToDeliberation(
        pairId:string
    ){

        const results =
            [
                ...this.reasoning.values()
            ].filter(
                result =>
                    result.pairId ===
                    pairId
            );

        if (
            results.length < 2
        ){

            throw new Error(
                "Deliberation requires independent reasoning from both architects."
            );

        }

        const architectIds =
            new Set(
                results.map(
                    result =>
                        result.architectId
                )
            );

        if (
            architectIds.size < 2
        ){

            throw new Error(
                "Deliberation requires two distinct architect identities."
            );

        }

        return results;

    }

    private key(
        pairId:string,
        architectId:string
    ){

        return (
            pairId +
            "::" +
            architectId
        );

    }

}

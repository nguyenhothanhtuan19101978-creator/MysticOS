/**
 * Mystic Eye Runtime Service
 *
 * MXA-EYE-004.A.1
 *
 * Responsibility:
 * Activate Mystic Eye inside runtime.
 *
 * No reasoning authority.
 */

type RuntimeContextValue =
    string
    | number
    | boolean
    | null
    | RuntimeContextValue[]
    | {
        readonly [key: string]: RuntimeContextValue;
    };

export class MysticEyeRuntimeService {

    observe(
        context: RuntimeContextValue
    ): {
        source: "MYSTIC_EYE_RUNTIME";
        status: "OBSERVED";
        timestamp: string;
        context: RuntimeContextValue;
        authority: "PERCEPTION_ONLY";
    } {

        return {

            source:
                "MYSTIC_EYE_RUNTIME",

            status:
                "OBSERVED",

            timestamp:
                new Date().toISOString(),

            context,

            authority:
                "PERCEPTION_ONLY"

        };

    }

}
 /**
  * MCK-CONSCIOUSNESS-127.2
  *
  * ThanhDien Presence Evolution Binding
  *
  * Responsibility:
  * Observes presence evolution transition.
  *
  * Governance:
  *
  * - No identity mutation
  * - No UI control
  * - Evidence driven evolution
  * - Immutable transition output
  */

import type {
    ThanhDienPresenceState
} from "./ThanhDienPresenceState";


export interface ThanhDienPresenceEvolutionResult {

    /**
     * Previous observed state.
     */
    readonly previous:
        ThanhDienPresenceState;


    /**
     * Current evolved state.
     */
    readonly current:
        ThanhDienPresenceState;


    /**
     * Evolution evidence.
     */
    readonly evidence:
        readonly string[];


    /**
     * Evolution confidence.
     */
    readonly confidence: number;


    /**
     * Observation timestamp.
     */
    readonly evolvedAt: string;
}


/**
 * Evaluate presence evolution.
 *
 * Pure observation function.
 */
export function evolveThanhDienPresence(
    current: ThanhDienPresenceState,
    signals: readonly string[]
): ThanhDienPresenceEvolutionResult {


    const nextMode =
        resolvePresenceMode(
            current.presenceMode,
            signals
        );


    const nextStage =
        resolveEvolutionStage(
            current.evolutionStage,
            signals
        );


    const evolvedState:
        ThanhDienPresenceState =
    {
        ...current,

        presenceMode:
            nextMode,

        evolutionStage:
            nextStage,

        contextSignals:
            [
                ...current.contextSignals,
                ...signals
            ],

        createdAt:
            new Date().toISOString()
    };


    return {

        previous:
            current,

        current:
            evolvedState,

        evidence:
            [
                "presence-signal-observed",
                "evolution-transition-evaluated"
            ],

        confidence:
            calculateConfidence(
                signals
            ),

        evolvedAt:
            new Date().toISOString()
    };
}



function resolvePresenceMode(
    current:
        ThanhDienPresenceState["presenceMode"],
    signals:
        readonly string[]
):
    ThanhDienPresenceState["presenceMode"] {


    if (
        signals.includes(
            "guidance-required"
        )
    ) {
        return "GUIDING";
    }


    if (
        signals.includes(
            "intelligence-active"
        )
    ) {
        return "ACTIVE";
    }


    return current;
}



function resolveEvolutionStage(
    current:
        ThanhDienPresenceState["evolutionStage"],
    signals:
        readonly string[]
):
    ThanhDienPresenceState["evolutionStage"] {


    if (
        signals.includes(
            "advanced-awareness"
        )
    ) {
        return "ADVANCED";
    }


    if (
        signals.includes(
            "stable-presence"
        )
    ) {
        return "STABLE";
    }


    return current;
}



function calculateConfidence(
    signals:
        readonly string[]
): number {


    if (
        signals.length === 0
    ) {
        return 0;
    }


    return Math.min(
        signals.length / 10,
        1
    );
}
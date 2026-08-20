import type {
    OperationalRealityState,
} from "../../../operation/reality/contracts/OperationalRealityStateContract";

import type {
    OperationalAnomaly,
} from "../../../operation/reality/contracts/OperationalAnomalyContract";

import type {
    TempleRealityEvent,
} from "../../../reality/temple/TempleRealityEvent";

import type {
    RealityContext,
} from "./RealityContextContract";

export class RealityContextBuilder {

    build(
        operationalState?: OperationalRealityState,
        anomalies: OperationalAnomaly[] = [],
        templeEvents: TempleRealityEvent[] = [],
    ): RealityContext {

        const operationalConfidence =
            operationalState?.patternConfidence ?? 0;

        const anomalyPenalty =
            anomalies.length === 0
                ? 1
                : Math.max(
                    0,
                    1 - anomalies.length * 0.05,
                );

        const continuity =
            Math.min(
                1,
                operationalConfidence * anomalyPenalty,
            );

        const confidence =
            operationalState
                ? Math.min(
                    operationalState.scheduleHealth,
                    operationalState.assignmentHealth,
                    operationalState.patternConfidence,
                )
                : 0;

        const authority =
            operationalState && templeEvents.length > 0
                ? "COMBINED"
                : operationalState
                    ? "OPERATIONAL"
                    : "TEMPLE";

        return {
            authority,
            operationalState,
            anomalies,
            templeEvents,
            observedAt: new Date().toISOString(),
            continuity,
            confidence,
        };
    }
}
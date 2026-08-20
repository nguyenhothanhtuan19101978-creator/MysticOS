import {
    UIRealitySimulationEngine,
} from "../simulation/UIRealitySimulationEngine";

import type {
    OperationalRealityState,
} from "../../../operation/reality/contracts/OperationalRealityStateContract";

import type {
    OperationalAnomaly,
} from "../../../operation/reality/contracts/OperationalAnomalyContract";

import type {
    TempleRealityEvent,
} from "../../../reality/temple/TempleRealityEvent";

export class RealitySimulationRuntime {

    private engine =
        new UIRealitySimulationEngine();

    simulate(
        surface: string,
        operationalState?: OperationalRealityState,
        anomalies: OperationalAnomaly[] = [],
        templeEvents: TempleRealityEvent[] = [],
    ) {

        return this.engine.simulate(
            surface,
            operationalState,
            anomalies,
            templeEvents,
        );
    }
}
import {
    ScenarioSimulationRunner,
} from "./SimulationScenarioRunner";

import {
    RealityImpactAnalyzer,
} from "./RealityImpactAnalyzer";

import {
    SimulationOutcomeEvaluator,
} from "./SimulationOutcomeEvaluator";

import {
    RealityContextBuilder,
} from "../reality/RealityContextBuilder";

import type {
    OperationalRealityState,
} from "../../../operation/reality/contracts/OperationalRealityStateContract";

import type {
    OperationalAnomaly,
} from "../../../operation/reality/contracts/OperationalAnomalyContract";

import type {
    TempleRealityEvent,
} from "../../../reality/temple/TempleRealityEvent";

export class UIRealitySimulationEngine {

    runner =
        new ScenarioSimulationRunner();

    impact =
        new RealityImpactAnalyzer();

    evaluator =
        new SimulationOutcomeEvaluator();

    reality =
        new RealityContextBuilder();

    simulate(
        surface: string,
        operationalState?: OperationalRealityState,
        anomalies: OperationalAnomaly[] = [],
        templeEvents: TempleRealityEvent[] = [],
    ) {

        const realityContext =
            this.reality.build(
                operationalState,
                anomalies,
                templeEvents,
            );

        const result =
            this.runner.run(surface);

        const analysis =
            this.impact.analyze(
                result,
                realityContext,
            );

        return {

            reality:
                realityContext,

            simulation:
                result,

            analysis,

            outcome:
                this.evaluator.evaluate(
                    analysis,
                ),
        };
    }
}
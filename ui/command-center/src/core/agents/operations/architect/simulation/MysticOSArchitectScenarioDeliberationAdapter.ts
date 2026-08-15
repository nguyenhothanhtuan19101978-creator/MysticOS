import type {
    MysticOSArchitectSimulationResult
} from "./MysticOSArchitectSimulationResult";

export interface MysticOSArchitectScenarioDeliberationContext {

    pairId:string;

    proposalId:string;

    preferredScenarioId:string | null;

    viableScenarioIds:string[];

    rejectedScenarioIds:string[];

    simulationIds:string[];

    sealed:boolean;

}

export class MysticOSArchitectScenarioDeliberationAdapter {

    create(
        pairId:string,
        proposalId:string,
        results:MysticOSArchitectSimulationResult[]
    ):MysticOSArchitectScenarioDeliberationContext {

        const ordered =
            [
                ...results
            ].sort(
                (
                    a,
                    b
                ) =>
                    b.riskAdjustedValue -
                    a.riskAdjustedValue
            );

        return {

            pairId,

            proposalId,

            preferredScenarioId:
                ordered.find(
                    result =>
                        result.recommendation ===
                        "PREFERRED"
                )?.scenarioId ??
                null,

            viableScenarioIds:
                ordered
                    .filter(
                        result =>
                            result.recommendation ===
                            "VIABLE"
                    )
                    .map(
                        result =>
                            result.scenarioId
                    ),

            rejectedScenarioIds:
                ordered
                    .filter(
                        result =>
                            result.recommendation ===
                            "REJECTED"
                    )
                    .map(
                        result =>
                            result.scenarioId
                    ),

            simulationIds:
                ordered.map(
                    result =>
                        result.simulationId
                ),

            sealed:true

        };

    }

}

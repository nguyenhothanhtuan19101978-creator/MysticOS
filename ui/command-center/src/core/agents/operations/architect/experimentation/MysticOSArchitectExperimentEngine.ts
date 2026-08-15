import {
    MysticOSArchitectExperimentGovernanceGate
} from "./MysticOSArchitectExperimentGovernanceGate";

import type {
    MysticOSArchitectExperiment
} from "./MysticOSArchitectExperiment";

export class MysticOSArchitectExperimentEngine {

    private readonly governance:
        MysticOSArchitectExperimentGovernanceGate;

    constructor(){

        this.governance =
            new MysticOSArchitectExperimentGovernanceGate();

    }

    authorize(
        experiment:
            MysticOSArchitectExperiment
    ){

        const decision =
            this.governance.evaluate(
                experiment
            );

        if (
            !decision.allowed
        ){

            return {

                ...experiment,

                status:
                    "REJECTED" as const,

                governanceDecision:
                    decision

            };

        }

        return {

            ...experiment,

            status:
                "AUTHORIZED" as const,

            governanceDecision:
                decision

        };

    }

}

import type {
    MysticOSArchitectExperiment
} from "./MysticOSArchitectExperiment";

export interface MysticOSArchitectExperimentGovernanceDecision {

    experimentId:string;

    allowed:boolean;

    reason:string;

}

export class MysticOSArchitectExperimentGovernanceGate {

    evaluate(
        experiment:
            MysticOSArchitectExperiment
    ):MysticOSArchitectExperimentGovernanceDecision {

        if (
            experiment.risk ===
            "HIGH"
        ){

            return {

                experimentId:
                    experiment.experimentId,

                allowed:false,

                reason:
                    "High-risk experimentation requires external governance authorization."

            };

        }

        if (
            !experiment.governanceRequired
        ){

            return {

                experimentId:
                    experiment.experimentId,

                allowed:true,

                reason:
                    "Experiment is within autonomous experimentation boundary."

            };

        }

        return {

            experimentId:
                experiment.experimentId,

            allowed:false,

            reason:
                "Experiment requires explicit governance authorization."

        };

    }

}

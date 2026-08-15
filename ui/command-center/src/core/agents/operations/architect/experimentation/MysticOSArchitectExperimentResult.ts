import type {
    MysticOSArchitectExperiment
} from "./MysticOSArchitectExperiment";

export interface MysticOSArchitectExperimentResult {

    experimentId:string;

    baselineAlignment:number;

    observedAlignment:number;

    improvement:number;

    hypothesisSupported:boolean;

    learningEligible:boolean;

    strategyCandidate:boolean;

    reason:string;

    completedAt:number;

}

export function evaluateExperiment(
    experiment:
        MysticOSArchitectExperiment,

    observedAlignment:number
):MysticOSArchitectExperimentResult {

    const improvement =
        observedAlignment -
        experiment.baselineAlignment;

    const hypothesisSupported =
        improvement >=
        experiment.expectedImprovement;

    const learningEligible =
        observedAlignment >= 70;

    const strategyCandidate =
        learningEligible &&
        hypothesisSupported;

    return {

        experimentId:
            experiment.experimentId,

        baselineAlignment:
            experiment.baselineAlignment,

        observedAlignment,

        improvement,

        hypothesisSupported,

        learningEligible,

        strategyCandidate,

        reason:
            strategyCandidate
                ? "Experiment produced sufficient evidence to become a strategy candidate."
                : learningEligible
                    ? "Experiment produced useful evidence but did not meet the improvement hypothesis."
                    : "Experiment did not produce sufficient reality alignment.",

        completedAt:
            Date.now()

    };

}

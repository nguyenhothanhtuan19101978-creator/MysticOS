import {
    MysticOSArchitectExperimentEngine
} from "../MysticOSArchitectExperimentEngine";

import {
    evaluateExperiment
} from "../MysticOSArchitectExperimentResult";

export function MysticOSArchitectExperimentTest(){

    const engine =
        new MysticOSArchitectExperimentEngine();

    const experiment = {

        experimentId:
            "experiment-001",

        cycleId:
            "cycle-001",

        objective:
            "Improve worksheet analysis reliability.",

        hypothesis:
            "Additional capability sequencing improves alignment.",

        baselineAlignment:
            60,

        expectedImprovement:
            10,

        capabilities:[
            "WORKSHEET_ANALYSIS",
            "CAPABILITY_GAP_DETECTION"
        ],

        risk:
            "LOW" as const,

        status:
            "PROPOSED" as const,

        governanceRequired:false,

        createdAt:
            Date.now()

    };

    const authorized =
        engine.authorize(
            experiment
        );

    if (
        authorized.status !==
        "AUTHORIZED"
    ){

        throw new Error(
            "Low-risk autonomous experiment should be authorized"
        );

    }

    const result =
        evaluateExperiment(
            experiment,
            80
        );

    if (
        !result.hypothesisSupported
    ){

        throw new Error(
            "Improvement above hypothesis must support experiment"
        );

    }

    if (
        !result.strategyCandidate
    ){

        throw new Error(
            "Strong experiment result should create strategy candidate"
        );

    }

    const failed =
        evaluateExperiment(
            experiment,
            50
        );

    if (
        failed.learningEligible
    ){

        throw new Error(
            "Low-alignment experiment must not become learning evidence"
        );

    }

    if (
        failed.strategyCandidate
    ){

        throw new Error(
            "Failed experiment must never become strategy candidate"
        );

    }

    const highRisk = {

        ...experiment,

        experimentId:
            "experiment-high-risk",

        risk:
            "HIGH" as const

    };

    const rejected =
        engine.authorize(
            highRisk
        );

    if (
        rejected.status !==
        "REJECTED"
    ){

        throw new Error(
            "High-risk autonomous experiment must be rejected"
        );

    }

    return
        "MysticOS Architect Controlled Experiment PASS";

}

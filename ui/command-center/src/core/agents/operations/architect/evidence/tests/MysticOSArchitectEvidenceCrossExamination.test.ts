import {
    MysticOSArchitectEvidenceFactory
} from "../MysticOSArchitectEvidenceFactory";

import {
    MysticOSArchitectEvidenceCrossExamination
} from "../MysticOSArchitectEvidenceCrossExamination";

import {
    MysticOSArchitectEvidenceComparison
} from "../MysticOSArchitectEvidenceComparison";

import {
    MysticOSArchitectEvidenceRegistry
} from "../MysticOSArchitectEvidenceRegistry";

import {
    MysticOSArchitectEvidenceGate
} from "../MysticOSArchitectEvidenceGate";

export function MysticOSArchitectEvidenceCrossExaminationTest(){

    const factory =
        new MysticOSArchitectEvidenceFactory();

    const examiner =
        new MysticOSArchitectEvidenceCrossExamination();

    const comparison =
        new MysticOSArchitectEvidenceComparison();

    const registry =
        new MysticOSArchitectEvidenceRegistry();

    const gate =
        new MysticOSArchitectEvidenceGate();

    const evidence =
        factory.create(

            "evidence-001",

            "worksheet-001",

            "Route demand increased.",

            "Demand increased by observed operational records.",

            Date.now(),

            85

        );

    const examinationA =
        examiner.examine(

            "pair-001",

            "architect-A",

            evidence,

            90,
            95,
            90,
            88,
            10,

            "Evidence strongly supports the primary hypothesis."

        );

    const examinationB =
        examiner.examine(

            "pair-001",

            "architect-B",

            evidence,

            88,
            95,
            86,
            60,
            35,

            "Evidence supports the claim but does not establish causation."

        );

    registry.register(
        examinationA
    );

    registry.register(
        examinationB
    );

    const result =
        comparison.compare(

            evidence.evidenceId,

            examinationA,

            examinationB

        );

    if (
        result.reliabilityGap < 0
    ){

        throw new Error(
            "Reliability gap cannot be negative."
        );

    }

    if (
        !result.architectA ||
        !result.architectB
    ){

        throw new Error(
            "Both architect examinations must be preserved."
        );

    }

    if (
        result.evidenceId !==
        evidence.evidenceId
    ){

        throw new Error(
            "Evidence comparison must preserve evidence identity."
        );

    }

    const gateResult =
        gate.evaluate(

            evidence.evidenceId,

            [
                examinationA,
                examinationB
            ]

        );

    if (
        gateResult.reliability < 0 ||
        gateResult.reliability > 100
    ){

        throw new Error(
            "Evidence reliability must remain within 0-100."
        );

    }

    if (
        registry.getByEvidence(
            evidence.evidenceId
        ).length !== 2
    ){

        throw new Error(
            "Both independent evidence examinations must be retained."
        );

    }

    return
        "MCK-OPERATION-ARCHITECT-026 PASS";

}

import type {
    MysticOSEvidenceExamination
} from "./MysticOSArchitectEvidence";

export interface MysticOSEvidenceComparison {

    evidenceId:string;

    architectA?:MysticOSEvidenceExamination;

    architectB?:MysticOSEvidenceExamination;

    reliabilityGap:number;

    agreement:boolean;

    contradictionDetected:boolean;

}

export class MysticOSArchitectEvidenceComparison {

    compare(
        evidenceId:string,
        architectA?:MysticOSEvidenceExamination,
        architectB?:MysticOSEvidenceExamination
    ):MysticOSEvidenceComparison {

        if (
            !architectA &&
            !architectB
        ){

            throw new Error(
                "At least one evidence examination is required."
            );

        }

        const reliabilityA =
            architectA?.reliability ?? 0;

        const reliabilityB =
            architectB?.reliability ?? 0;

        const reliabilityGap =
            Math.abs(
                reliabilityA -
                reliabilityB
            );

        const agreement =
            !!architectA &&
            !!architectB &&
            Math.abs(
                architectA.support -
                architectB.support
            ) <= 15 &&
            Math.abs(
                architectA.contradiction -
                architectB.contradiction
            ) <= 15;

        const contradictionDetected =
            !!architectA &&
            !!architectB &&
            (
                architectA.contradiction >= 60 ||
                architectB.contradiction >= 60
            );

        return {

            evidenceId,

            architectA,

            architectB,

            reliabilityGap,

            agreement,

            contradictionDetected

        };

    }

}

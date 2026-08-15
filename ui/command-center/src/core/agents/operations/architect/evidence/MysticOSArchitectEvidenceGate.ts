import type {
    MysticOSEvidenceExamination
} from "./MysticOSArchitectEvidence";

export interface MysticOSEvidenceGateResult {

    evidenceId:string;

    reliability:number;

    sufficient:boolean;

    contradictionDetected:boolean;

    requiresReview:boolean;

}

export class MysticOSArchitectEvidenceGate {

    evaluate(
        evidenceId:string,
        examinations:
            MysticOSEvidenceExamination[]
    ):MysticOSEvidenceGateResult {

        if (
            examinations.length === 0
        ){

            throw new Error(
                "Evidence gate requires at least one examination."
            );

        }

        const reliability =
            Math.round(
                examinations.reduce(
                    (
                        total,
                        examination
                    ) =>
                        total +
                        examination.reliability,
                    0
                ) /
                examinations.length
            );

        const contradictionDetected =
            examinations.some(
                examination =>
                    examination.contradiction >= 60
            );

        const sufficient =
            reliability >= 60 &&
            !(
                contradictionDetected &&
                reliability < 75
            );

        return {

            evidenceId,

            reliability,

            sufficient,

            contradictionDetected,

            requiresReview:
                contradictionDetected ||
                reliability < 60

        };

    }

}

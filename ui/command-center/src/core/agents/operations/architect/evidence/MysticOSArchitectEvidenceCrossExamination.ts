import type {
    MysticOSArchitectEvidence,
    MysticOSEvidenceExamination
} from "./MysticOSArchitectEvidence";

export class MysticOSArchitectEvidenceCrossExamination {

    examine(
        pairId:string,
        architectId:string,
        evidence:MysticOSArchitectEvidence,
        relevance:number,
        freshness:number,
        consistency:number,
        support:number,
        contradiction:number,
        conclusion:string
    ):MysticOSEvidenceExamination {

        const bounded =
            (value:number) =>
                Math.max(
                    0,
                    Math.min(
                        100,
                        value
                    )
                );

        const r =
            bounded(relevance);

        const f =
            bounded(freshness);

        const c =
            bounded(consistency);

        const s =
            bounded(support);

        const x =
            bounded(contradiction);

        const reliability =
            Math.round(
                (
                    r +
                    f +
                    c +
                    s +
                    (100 - x)
                ) / 5
            );

        return {

            examinationId:
                evidence.evidenceId +
                "-" +
                architectId +
                "-" +
                Date.now(),

            pairId,

            evidenceId:
                evidence.evidenceId,

            architectId,

            relevance:r,

            freshness:f,

            consistency:c,

            support:s,

            contradiction:x,

            reliability,

            conclusion,

            createdAt:
                Date.now(),

            sealed:true

        };

    }

}

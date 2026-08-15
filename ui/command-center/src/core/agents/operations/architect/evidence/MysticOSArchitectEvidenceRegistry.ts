import type {
    MysticOSEvidenceExamination
} from "./MysticOSArchitectEvidence";

export class MysticOSArchitectEvidenceRegistry {

    private readonly examinations =
        new Map<
            string,
            MysticOSEvidenceExamination
        >();

    register(
        examination:MysticOSEvidenceExamination
    ){

        if (
            !examination.sealed
        ){

            throw new Error(
                "Only sealed evidence examinations may be registered."
            );

        }

        this.examinations.set(
            examination.examinationId,
            examination
        );

        return examination;

    }

    getByEvidence(
        evidenceId:string
    ){

        return [
            ...this.examinations.values()
        ].filter(
            examination =>
                examination.evidenceId ===
                evidenceId
        );

    }

    getByPair(
        pairId:string
    ){

        return [
            ...this.examinations.values()
        ].filter(
            examination =>
                examination.pairId ===
                pairId
        );

    }

}

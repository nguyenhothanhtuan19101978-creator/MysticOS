import type {
    MysticOSArchitectEvidence
} from "./MysticOSArchitectEvidence";

export class MysticOSArchitectEvidenceFactory {

    create(
        evidenceId:string,
        sourceId:string,
        claim:string,
        observedValue:string,
        observedAt:number,
        confidence:number
    ):MysticOSArchitectEvidence {

        return {

            evidenceId,

            sourceId,

            claim,

            observedValue,

            observedAt,

            confidence:
                Math.max(
                    0,
                    Math.min(
                        100,
                        confidence
                    )
                ),

            status:
                "INSUFFICIENT"

        };

    }

}

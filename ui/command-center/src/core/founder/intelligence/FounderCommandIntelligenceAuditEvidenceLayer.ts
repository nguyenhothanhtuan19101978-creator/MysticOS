export interface FounderCommandIntelligenceAuditEvidence {

    evidenceId: string;

    commandId: string;

    lifecycleStage: string;

    action: string;

    timestamp: number;

}



export class FounderCommandIntelligenceAuditEvidenceLayer {


    static record(
        commandId: string,
        lifecycleStage: string,
        action: string
    ): FounderCommandIntelligenceAuditEvidence {


        return {

            evidenceId:
                crypto.randomUUID(),

            commandId,

            lifecycleStage,

            action,

            timestamp:
                Date.now()

        };

    }

}

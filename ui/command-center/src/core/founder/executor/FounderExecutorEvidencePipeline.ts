import type {
    FounderExecutorResult
}
from "./FounderExecutorResult";


import {
    FounderExecutorEvidenceAdapter
}
from "./FounderExecutorEvidenceAdapter";


import {
    FounderExecutorAuditBridge
}
from "./FounderExecutorAuditBridge";


import {
    FounderExecutorAuditGovernanceGuard
}
from "./FounderExecutorAuditGovernanceGuard";



export interface FounderExecutorPipelineResult {

    accepted: boolean;

    commandId: string;

    stage: string;

    reason: string;

}



export class FounderExecutorEvidencePipeline {



    static process(
        result: FounderExecutorResult
    ): FounderExecutorPipelineResult {


        const evidence =
            FounderExecutorEvidenceAdapter.create(
                result
            );


        const audit =
            FounderExecutorAuditBridge.record(
                evidence
            );


        const governance =
            FounderExecutorAuditGovernanceGuard.validate(
                audit
            );



        return {

            accepted:
                governance.accepted,

            commandId:
                governance.commandId,

            stage:
                "EXECUTOR_EVIDENCE_PIPELINE",

            reason:
                governance.reason

        };

    }

}

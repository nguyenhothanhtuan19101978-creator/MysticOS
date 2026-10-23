import type {
    FounderExecutionReceipt
} from "./FounderCommandExecutionReceipt";


import {
    FounderCommandAuditEvidenceLayer
} from "./FounderCommandAuditEvidenceLayer";


export interface FounderExecutionLifecycleResult {

    commandId: string;

    receipt:
        FounderExecutionReceipt;

    audited: boolean;

}


export class FounderCommandExecutionLifecycle {


    private readonly evidence =
        new FounderCommandAuditEvidenceLayer();



    complete(
        receipt: FounderExecutionReceipt
    ):
        FounderExecutionLifecycleResult {


        this.evidence.record({

            id:
                `${receipt.commandId}-${Date.now()}`,

            commandId:
                receipt.commandId,

            event:
                "EXECUTED",

            authority:
                "FOUNDER",

            message:
                "Founder command execution lifecycle completed",

            timestamp:
                Date.now()

        });



        return {

            commandId:
                receipt.commandId,

            receipt,

            audited:
                true

        };

    }


    getEvidence(){

        return this.evidence.getHistory();

    }

}

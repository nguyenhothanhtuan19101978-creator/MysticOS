export type AssistanceAuditStage =

    | "SUGGESTED"

    | "PREPARED"

    | "REVIEWED"

    | "HANDED_OFF"

    | "DECIDED";



export interface AssistanceAuditRecord {

    id:
        string;

    stage:
        AssistanceAuditStage;

    referenceId:
        string;

    timestamp:
        number;
}



export class FounderAssistanceAuditTrail {



    private records:
        AssistanceAuditRecord[] = [];



    record(

        stage:
            AssistanceAuditStage,

        referenceId:
            string

    ): AssistanceAuditRecord {


        const record = {

            id:
                crypto.randomUUID(),

            stage,

            referenceId,

            timestamp:
                Date.now()
        };


        this.records.push(
            record
        );


        return record;
    }



    history():
        AssistanceAuditRecord[] {


        return this.records;
    }
}

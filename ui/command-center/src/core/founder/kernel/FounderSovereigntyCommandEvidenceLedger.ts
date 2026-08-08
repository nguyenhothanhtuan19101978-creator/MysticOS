export type FounderCommandEvidenceEvent =

    | "COMMAND_RECEIVED"

    | "AUTHORITY_VALIDATED"

    | "COMMAND_ACCEPTED"

    | "COMMAND_BLOCKED";



export interface FounderCommandEvidenceRecord {


    id:
        string;


    event:
        FounderCommandEvidenceEvent;


    command:
        string;


    domain:
        string;


    accepted:
        boolean;


    reason:
        string;


    authority:
        "FOUNDER";


    timestamp:
        number;
}



export class FounderSovereigntyCommandEvidenceLedger {



    private readonly records:
        FounderCommandEvidenceRecord[] = [];



    append(

        record:
            FounderCommandEvidenceRecord

    ):
        FounderCommandEvidenceRecord {


        this.records.push(record);

        return record;
    }



    latest():

        FounderCommandEvidenceRecord | undefined {


        return this.records[
            this.records.length - 1
        ];
    }



    getAll():

        FounderCommandEvidenceRecord[] {


        return [
            ...this.records
        ];
    }
}
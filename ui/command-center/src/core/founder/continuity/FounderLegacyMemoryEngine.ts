import type {
    FounderContinuityIntent
} from "./FounderContinuityIntentContract";


export interface FounderLegacyRecord {

    id: string;

    continuityIntentId: string;

    domain: string;

    statement: string;

    preservedBy:
        "FOUNDER";

    timestamp: number;
}


export class FounderLegacyMemoryEngine {


    private readonly records:
        FounderLegacyRecord[] = [];


    preserve(
        intent:
            FounderContinuityIntent
    ):
        FounderLegacyRecord {


        const record: FounderLegacyRecord = {

            id:
                crypto.randomUUID(),

            continuityIntentId:
                intent.id,

            domain:
                intent.domain,

            statement:
                intent.statement,

            preservedBy:
                "FOUNDER",

            timestamp:
                Date.now()
        };


        this.records.push(record);


        return record;
    }


    getLegacy():

        FounderLegacyRecord[] {


        return [
            ...this.records
        ];
    }
}
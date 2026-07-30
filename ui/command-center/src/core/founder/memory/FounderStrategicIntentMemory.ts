export interface FounderStrategicIntentRecord {

    id:
        string;

    intent:
        string;

    category:
        | "VISION"

        | "STRATEGY"

        | "PRIORITY"

        | "PRINCIPLE";

    confirmed:
        boolean;

    createdAt:
        number;
}



export class FounderStrategicIntentMemory {



    private records:
        FounderStrategicIntentRecord[] = [];



    store(

        record:
            FounderStrategicIntentRecord

    ): void {


        this.records.push(
            record
        );
    }



    findByCategory(

        category:
            FounderStrategicIntentRecord["category"]

    ):
        FounderStrategicIntentRecord[] {


        return this.records.filter(

            record =>
                record.category === category

        );
    }



    all():
        FounderStrategicIntentRecord[] {


        return this.records;
    }
}

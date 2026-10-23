export interface CouncilLearningRecord {


    id:
        string;



    pattern:
        string;



    outcome:
        string;



    timestamp:
        number;

}



export class CouncilLearningMemory {



    private records:
        CouncilLearningRecord[] = [];



    remember(

        record:
            CouncilLearningRecord

    ) {


        this.records.push(
            record
        );

    }



    all():

        CouncilLearningRecord[] {


        return [
            ...this.records
        ];

    }



    latest():

        CouncilLearningRecord | undefined {


        return this.records[
            this.records.length - 1
        ];

    }


}

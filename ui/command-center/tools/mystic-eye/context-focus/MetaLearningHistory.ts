export interface LearningRecord {

    strategy: string;

    performance: number;

    timestamp: number;

}


export class MetaLearningHistory {


    private records: LearningRecord[] = [];


    add(record: LearningRecord) {

        this.records.push(record);

    }


    getHistory() {

        return this.records;

    }


}

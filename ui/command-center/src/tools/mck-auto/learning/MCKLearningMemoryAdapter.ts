import type {
    MCKLearningRecord
} from "./MCKLearningContract";



export class MCKLearningMemoryAdapter {



    private readonly memory:
        MCKLearningRecord[] = [];



    store(

        record:
            MCKLearningRecord

    ):
        void {


        this.memory.push(
            record
        );

    }



    recall():

        MCKLearningRecord[] {


        return [
            ...this.memory
        ];

    }



    latest():

        MCKLearningRecord | undefined {


        return this.memory[
            this.memory.length - 1
        ];

    }


}
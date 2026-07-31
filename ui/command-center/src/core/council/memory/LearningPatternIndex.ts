import type {
    CouncilLearningRecord
} from "./CouncilLearningMemory";



export class LearningPatternIndex {



    private index:

        Map<string, CouncilLearningRecord[]> =
            new Map();



    add(

        record:
            CouncilLearningRecord

    ) {


        const existing =
            this.index.get(
                record.pattern
            )
            ||
            [];



        existing.push(
            record
        );



        this.index.set(

            record.pattern,

            existing

        );

    }



    find(

        pattern:
            string

    ):

        CouncilLearningRecord[] {


        return (

            this.index.get(
                pattern
            )
            ||
            []

        );

    }



    size():

        number {


        return this.index.size;

    }


}

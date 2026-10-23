export interface CouncilKnowledgeRecord {


    id:
        string;



    pattern:
        string;



    knowledge:
        string;



    confidence:
        number;



    timestamp:
        number;

}



export class CouncilKnowledgeBase {



    private knowledge:

        CouncilKnowledgeRecord[] = [];



    consolidate(

        record:
            CouncilKnowledgeRecord

    ) {


        this.knowledge.push(
            record
        );

    }



    all():

        CouncilKnowledgeRecord[] {


        return [
            ...this.knowledge
        ];

    }



    findByPattern(

        pattern:
            string

    ):


        CouncilKnowledgeRecord[] {


        return this.knowledge.filter(

            item =>

                item.pattern === pattern

        );

    }


}

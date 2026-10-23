import type {
    CouncilKnowledgeRecord
} from "./CouncilKnowledgeBase";



export class CouncilKnowledgeRetrievalService {



    private readonly knowledge:

        CouncilKnowledgeRecord[];



    constructor(

        knowledge:
            CouncilKnowledgeRecord[]

    ) {


        this.knowledge =
            knowledge;

    }



    retrieve(

        pattern:
            string

    ):

        CouncilKnowledgeRecord[] {


        return this.knowledge.filter(

            item =>

                item.pattern === pattern

        );

    }



    count():

        number {


        return this.knowledge.length;

    }


}

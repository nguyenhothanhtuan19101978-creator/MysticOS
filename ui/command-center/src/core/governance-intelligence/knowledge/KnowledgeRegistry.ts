import type {

    GovernanceKnowledge

}

from "./GovernanceKnowledge";





export class KnowledgeRegistry {



    private knowledge:

        GovernanceKnowledge[];



    constructor(){


        this.knowledge = [];

    }





    register(

        item:GovernanceKnowledge

    ):void {


        this.knowledge.push(

            item

        );

    }





    getAll():

        GovernanceKnowledge[] {


        return [

            ...this.knowledge

        ];

    }





    findByType(

        type:string

    ) {


        return this.knowledge.filter(

            item =>

                item.type === type

        );

    }





    clear():void {


        this.knowledge = [];

    }



}





export const knowledgeRegistry =

    new KnowledgeRegistry();


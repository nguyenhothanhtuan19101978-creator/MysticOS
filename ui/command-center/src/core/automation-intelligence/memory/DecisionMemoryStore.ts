import type {

    DecisionMemory

}

from "./DecisionMemory";





export class DecisionMemoryStore {



    private memories:

    DecisionMemory[] = [];





    remember(

        memory:DecisionMemory

    ){


        this.memories.push(memory);


    }





    findByDecision(

        decisionId:string

    ):

    DecisionMemory | undefined {


        return this.memories.find(

            memory =>

                memory.decisionId === decisionId


        );


    }





    list(){

        return this.memories;

    }



}





export const decisionMemoryStore =

    new DecisionMemoryStore();


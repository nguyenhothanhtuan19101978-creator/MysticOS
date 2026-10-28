// src/ui/temple/evolution/MemoryEvolutionEngine.ts


import type {

    EvolutionState

} from "./EvolutionState";


import type {

    MemoryFeedback

} from "./MemoryFeedback";





export class MemoryEvolutionEngine {



    private states:

    EvolutionState[] = [];





    evolve(

        feedback:MemoryFeedback

    ){



        const state:EvolutionState = {


            roomId:

                feedback.roomId,


            experience:

                feedback.memoryAdded,


            growth:

                "IMPROVING",


            lastEvolution:

                Date.now()


        };




        this.states.push(

            state

        );



    }





    get(

        roomId:string

    ){


        return this.states.find(

            state =>

            state.roomId === roomId

        );


    }





    all(){


        return this.states;


    }


}
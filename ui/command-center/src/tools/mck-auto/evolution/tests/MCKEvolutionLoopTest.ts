import {
    MCKEvolutionLoopEngine
} from "../MCKEvolutionLoopEngine";



export class MCKEvolutionLoopTest {



    run(){



        const engine =
            new MCKEvolutionLoopEngine();



        const result =
            engine.advance({

                mckId:
                    "MCK-AUTO-015.5",


                currentState:
                    "OBSERVE",


                confidence:
                    0.9,


                success:
                    true,


                timestamp:
                    Date.now()

            });



        return {


            success:
                result.nextState ===
                "DECIDE",


            state:
                result.nextState,


            evolved:
                result.evolved


        };


    }


}
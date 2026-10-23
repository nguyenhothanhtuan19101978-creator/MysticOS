import {

    ConstitutionIntelligenceAwarenessBoundaryEngine

} from "../ConstitutionIntelligenceAwarenessBoundaryEngine";



export class ConstitutionIntelligenceAwarenessBoundaryEngineTest {



    run(){


        const engine =

            new ConstitutionIntelligenceAwarenessBoundaryEngine();





        const observe =

            engine.evaluate(

                "OBSERVE"

            );





        const mutate =

            engine.evaluate(

                "MUTATE"

            );





        return {


            success:

                observe.allowed === true

                &&

                mutate.allowed === false

        };

    }

}
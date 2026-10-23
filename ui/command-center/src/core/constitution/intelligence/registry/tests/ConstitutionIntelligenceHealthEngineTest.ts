import {

    ConstitutionIntelligenceHealthRegistry

} from "../ConstitutionIntelligenceHealthRegistry";


import {

    ConstitutionIntelligenceHealthEngine

} from "../ConstitutionIntelligenceHealthEngine";



export class ConstitutionIntelligenceHealthEngineTest {



    run(){


        const registry =

            new ConstitutionIntelligenceHealthRegistry();





        const engine =

            new ConstitutionIntelligenceHealthEngine(

                registry

            );





        const result =

            engine.evaluate(

                "CONSTITUTION-EVOLUTION",

                0.9,

                0.8

            );





        return {


            success:

                result.healthStatus === "HEALTHY"

        };

    }

}
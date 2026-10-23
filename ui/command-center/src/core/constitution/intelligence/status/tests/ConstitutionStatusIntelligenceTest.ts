import {

    ConstitutionStatusIntelligenceService

} from "../ConstitutionStatusIntelligenceService";



export class ConstitutionStatusIntelligenceTest {



    run(){


        const service =

            new ConstitutionStatusIntelligenceService();



        const result =

            service.inspect(

                "CONSTITUTION-V1",

                "1.0",

                10

            );





        return {


            success:

                result.health ===

                "HEALTHY",


            active:

                result.active

        };

    }

}
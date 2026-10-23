import {

    ConstitutionCommandAdapter

} from "../ConstitutionCommandAdapter";



export class ConstitutionCommandIntegrationTest {



    run(){


        const adapter =

            new ConstitutionCommandAdapter();



        const result =

            adapter.execute({

                command:

                    "STATUS",


                constitutionId:

                    "CONSTITUTION-V1",


                timestamp:

                    Date.now()

            });





        return {


            success:

                result.success,


            command:

                result.command

        };

    }

}
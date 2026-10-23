import {

    ConstitutionCapabilityGrowthMemoryService

} from "../ConstitutionCapabilityGrowthMemoryService";



export class ConstitutionCapabilityGrowthMemoryTest {



    run(){


        const service =

            new ConstitutionCapabilityGrowthMemoryService();





        const result =

            service.store({

                recordId:

                    "GROWTH-001",


                constitutionId:

                    "CONSTITUTION-V1",


                capabilityId:

                    "AWARENESS",


                capabilityName:

                    "Awareness Intelligence",


                score:

                    0.85,


                timestamp:

                    Date.now()

            });





        return {


            success:

                result.records.length === 1,


            score:

                result.currentScore

        };

    }

}
import type {

    CapabilityGrowthRecord,

    CapabilityGrowthHistory

} from "./ConstitutionCapabilityGrowthMemoryContract";



export class ConstitutionCapabilityGrowthMemoryService {



    private records:

        CapabilityGrowthRecord[] = [];





    store(

        record:

            CapabilityGrowthRecord

    ):

        CapabilityGrowthHistory {



        this.records.push(

            record

        );





        return {


            constitutionId:

                record.constitutionId,


            records:

                this.records,


            currentScore:

                record.score,


            generatedAt:

                Date.now()

        };

    }

}
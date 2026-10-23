import type {

    ConstitutionHealthMemoryRecord,

    ConstitutionHealthTrendHistory

} from "./ConstitutionHealthTrendMemoryContract";



export class ConstitutionHealthTrendMemoryService {



    private records:

        ConstitutionHealthMemoryRecord[] = [];





    store(

        record:

            ConstitutionHealthMemoryRecord

    ):

        ConstitutionHealthTrendHistory {



        this.records.push(

            record

        );





        const confidence =

            this.records.reduce(

                (

                    total,

                    item

                ) =>

                    total + item.confidence,

                0

            )

            /

            this.records.length;





        return {


            constitutionId:

                record.constitutionId,


            records:

                this.records,


            latestHealth:

                record.health,


            averageConfidence:

                confidence,


            generatedAt:

                Date.now()

        };

    }



}
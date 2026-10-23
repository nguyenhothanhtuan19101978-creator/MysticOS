import {

    ConstitutionMaturityTrendAnalyzer

} from "../ConstitutionMaturityTrendAnalyzer";



export class ConstitutionMaturityTrendTest {



    run(){


        const analyzer =

            new ConstitutionMaturityTrendAnalyzer();





        const result =

            analyzer.analyze(

                "CONSTITUTION-V1",

                [

                    {

                        snapshotId:

                            "OLD",


                        maturityIndex:

                            0.6,


                        timestamp:

                            Date.now()

                    },

                    {

                        snapshotId:

                            "NEW",


                        maturityIndex:

                            0.8,


                        timestamp:

                            Date.now()

                    }

                ]

            );





        return {


            success:

                result.status === "GROWING",


            delta:

                result.delta

        };

    }

}
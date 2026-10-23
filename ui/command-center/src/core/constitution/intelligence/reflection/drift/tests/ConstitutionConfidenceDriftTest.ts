import {

    ConstitutionConfidenceDriftAnalyzer

} from "../ConstitutionConfidenceDriftAnalyzer";



export class ConstitutionConfidenceDriftTest {



    run(){


        const analyzer =

            new ConstitutionConfidenceDriftAnalyzer();





        const result =

            analyzer.analyze(

                "CONSTITUTION-V1",

                [

                    {

                        sampleId:

                            "OLD",


                        confidence:

                            0.9,


                        timestamp:

                            Date.now()

                    },

                    {

                        sampleId:

                            "NEW",


                        confidence:

                            0.7,


                        timestamp:

                            Date.now()

                    }

                ]

            );





        return {


            success:

                result.status === "DECLINING",


            delta:

                result.delta

        };

    }

}
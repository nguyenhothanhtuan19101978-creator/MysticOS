import {

    ConstitutionIntelligenceReflectionAnalyzer

} from "../ConstitutionIntelligenceReflectionAnalyzer";



export class ConstitutionIntelligenceReflectionTest {



    run(){


        const analyzer =

            new ConstitutionIntelligenceReflectionAnalyzer();





        const result =

            analyzer.analyze(

                "CONSTITUTION-V1",

                [

                    {

                        metricId:

                            "CONFIDENCE",


                        name:

                            "Evidence Confidence",


                        value:

                            0.9,


                        description:

                            "Evidence reliability score",


                        timestamp:

                            Date.now()

                    }

                ]

            );





        return {


            success:

                result.status === "HEALTHY",


            score:

                result.intelligenceScore

        };

    }

}
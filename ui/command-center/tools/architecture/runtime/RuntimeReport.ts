import {
    RuntimeAnalysisContext
} from "./RuntimeAnalysisContext";





export interface RuntimeReportData {


    summary:{


        files:number;


        domains:number;


    };



    distribution:
        Record<string,number>;



    unknownFiles:number;



    unknownAnalysis:{


        inferred:number;


        unresolved:number;


    };



    health:
        "GOOD"
        |
        "WARNING"
        |
        "CRITICAL";



}









export class RuntimeReport {





    static generate(

        context:RuntimeAnalysisContext

    ):RuntimeReportData {




        const graph =

            context.graph;



        const unknownInsights =

            context.unknownInsights;







        const unknownFiles =

            graph.domains["unknown"] ?? 0;








        const unknownAnalysis =

            this.analyzeUnknown(

                unknownInsights,

                unknownFiles

            );








        return {



            summary:{


                files:

                    graph.nodes.length,



                domains:

                    Object.keys(

                        graph.domains

                    ).length



            },






            distribution:

                graph.domains,








            unknownFiles,







            unknownAnalysis,








            health:

                this.calculateHealth(

                    unknownAnalysis

                )




        };



    }









    private static analyzeUnknown(

        insights:RuntimeUnknownInsight[],

        unresolved:number

    ){




        let inferred = 0;





        for(

            const insight of insights

        ){



            if(

                insight.suggestedDomain !== "unknown"

                &&

                insight.confidence >= 0.7

            ){

                inferred++;

            }



        }






        return {


            inferred,


            unresolved



        };



    }









    private static calculateHealth(

        analysis:{

            inferred:number;

            unresolved:number;

        }

    ):



    "GOOD"

    |

    "WARNING"

    |

    "CRITICAL" {






        if(

            analysis.unresolved === 0

        ){

            return "GOOD";

        }







        if(

            analysis.unresolved < 10

        ){

            return "WARNING";

        }







        return "CRITICAL";



    }





}
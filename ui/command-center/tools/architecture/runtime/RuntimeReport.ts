import {
    RuntimeGraph
} from "./RuntimeGraphBuilder";



export interface RuntimeReportData {


    summary:{

        files:number;

        domains:number;

    };


    distribution:
        Record<string,number>;


    unknownFiles:number;


    health:
        "GOOD"
        |
        "WARNING"
        |
        "CRITICAL";


}






export class RuntimeReport {



    static generate(
        graph:RuntimeGraph
    ):RuntimeReportData {



        const unknownFiles =
            graph.domains["unknown"] ?? 0;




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



            health:
                this.calculateHealth(
                    unknownFiles
                )


        };


    }







    private static calculateHealth(
        unknownFiles:number
    ):
    "GOOD"
    |
    "WARNING"
    |
    "CRITICAL" {



        if(
            unknownFiles === 0
        ){

            return "GOOD";

        }



        if(
            unknownFiles < 10
        ){

            return "WARNING";

        }



        return "CRITICAL";

    }


}

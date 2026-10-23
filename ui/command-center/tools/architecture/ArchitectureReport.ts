/**
 * MysticOS Architecture Analyzer
 *
 * ArchitectureReport
 *
 * Aggregates architecture analysis
 * results into final report.
 */


import {
    ImportGraph
} from "./ImportGraph";


import {
    CircularReport
} from "./CircularDetector";


import {
    LayerReport
} from "./LayerValidator";



export interface Hotspot {

    file:string;

    incoming:number;

    outgoing:number;

    risk:string;

}



export interface ArchitectureReportData {


    summary:{

        files:number;

        imports:number;

        cycles:number;

        violations:number;

    };


    hotspots:Hotspot[];


    cycles:string[][];


    layerViolations:unknown[];

}



export class ArchitectureReport {



    /**
     * Generate complete report
     */
    static generate(
        graph:ImportGraph,
        circular:CircularReport,
        layers:LayerReport
    ):
    ArchitectureReportData {



        return {


            summary:{

                files:
                    graph.getNodes()
                        .length,


                imports:
                    this.countImports(
                        graph
                    ),


                cycles:
                    circular.cycles
                        .length,


                violations:
                    layers.violations
                        .length

            },


            hotspots:
                this.calculateHotspots(
                    graph
                ),



            cycles:
                circular.cycles,



            layerViolations:
                layers.violations


        };


    }





    /**
     * Count dependency edges
     */
    private static countImports(
        graph:ImportGraph
    ):
    number {


        let total = 0;



        for(
            const node of graph.getNodes()
        ){

            total +=
                node.imports.size;

        }



        return total;

    }





    /**
     * Detect dependency hotspots
     */
    private static calculateHotspots(
        graph:ImportGraph
    ):
    Hotspot[] {


        return graph
            .getNodes()
            .map(node=>{


                const incoming =
                    graph.getDependentCount(
                        node.id
                    );


                const outgoing =
                    graph.getDependencyCount(
                        node.id
                    );



                let risk =
                    "LOW";



                if(
                    incoming > 10 ||
                    outgoing > 10
                ){

                    risk =
                        "HIGH";

                }

                else if(
                    incoming > 5 ||
                    outgoing > 5
                ){

                    risk =
                        "MEDIUM";

                }



                return {

                    file:
                        node.id,

                    incoming,

                    outgoing,

                    risk

                };


            })

            .sort(
                (
                    a,
                    b
                ) =>
                    (
                        b.incoming +
                        b.outgoing
                    )
                    -
                    (
                        a.incoming +
                        a.outgoing
                    )
            )

            .slice(
                0,
                20
            );

    }


}
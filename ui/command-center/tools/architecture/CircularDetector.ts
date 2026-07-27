/**
 * MysticOS Architecture Analyzer
 *
 * CircularDetector
 *
 * Detects circular dependencies
 * inside ImportGraph.
 */


import {
    ImportGraph
} from "./ImportGraph";



export interface CircularReport {

    cycles:string[][];

}



export class CircularDetector {


    private graph:
    ImportGraph;



    constructor(
        graph:ImportGraph
    ){

        this.graph =
            graph;

    }



    /**
     * Detect all circular dependencies
     */
    detect():
    CircularReport {


        const cycles:string[][] =
            [];


        const visited =
            new Set<string>();


        const stack =
            new Set<string>();



        const nodes =
            this.graph.getNodes();



        for(
            const node of nodes
        ){

            this.walk(
                node.id,
                [],
                visited,
                stack,
                cycles
            );

        }



        return {

            cycles:
                this.removeDuplicates(
                    cycles
                )

        };

    }





    /**
     * DFS graph traversal
     */
    private walk(
        current:string,
        path:string[],
        visited:Set<string>,
        stack:Set<string>,
        cycles:string[][]
    ):void {


        if(
            stack.has(current)
        ){

            const index =
                path.indexOf(
                    current
                );


            if(
                index >= 0
            ){

                cycles.push(
                    [
                        ...path.slice(index),
                        current
                    ]
                );

            }


            return;

        }



        if(
            visited.has(current)
        ){

            return;

        }



        visited.add(
            current
        );


        stack.add(
            current
        );



        const dependencies =
            this.graph.getDependencies(
                current
            );



        for(
            const dependency of dependencies
        ){

            this.walk(
                dependency,
                [
                    ...path,
                    current
                ],
                visited,
                stack,
                cycles
            );

        }



        stack.delete(
            current
        );

    }





    /**
     * Remove duplicate cycles
     */
    private removeDuplicates(
        cycles:string[][]
    ):
    string[][] {


        const unique =
            new Map<string,string[]>();



        for(
            const cycle of cycles
        ){

            const key =
                cycle
                .slice()
                .sort()
                .join("|");


            if(
                !unique.has(key)
            ){

                unique.set(
                    key,
                    cycle
                );

            }

        }



        return Array.from(
            unique.values()
        );

    }


}
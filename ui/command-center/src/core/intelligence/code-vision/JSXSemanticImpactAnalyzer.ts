import type { JSXSemanticDependencyGraph } from "./JSXSemanticDependencyGraph";


import type { JSXSemanticImpact } from "./JSXSemanticImpact";
import type { JSXSemanticImpactReport } from "./JSXSemanticImpact";


export class JSXSemanticImpactAnalyzer {


    analyze(
        graph:JSXSemanticDependencyGraph,
        changedNode:string
    ):JSXSemanticImpactReport {


        const impacts:JSXSemanticImpact[] = [];


        for(
            const edge of graph.edges
        ){

            if(
                edge.sourceId === changedNode
            ){

                impacts.push({

                    sourceId:
                        changedNode,

                    targetId:
                        edge.targetId,

                    level:
                        "HIGH",

                    reason:
                        "direct dependency change",

                    dependencyPath:[
                        changedNode,
                        edge.targetId
                    ]

                });

            }


        }


        return {

            impactedNodes:
                Object.freeze(
                    impacts
                ),

            affectedCount:
                impacts.length,


            risk:
                impacts.length > 0
                    ? "HIGH"
                    : "LOW",


            valid:true

        };

    }

}
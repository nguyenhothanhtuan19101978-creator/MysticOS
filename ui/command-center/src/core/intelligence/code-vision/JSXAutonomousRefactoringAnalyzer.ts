import {
    JSXSemanticDependencyGraph
} from "./JSXSemanticDependencyGraph";


import {
    JSXRefactorProposal,
    JSXRefactorReport
} from "./JSXRefactorProposal";



export class JSXAutonomousRefactoringAnalyzer {


    analyze(
        graph: JSXSemanticDependencyGraph
    ): JSXRefactorReport {


        const proposals:
            JSXRefactorProposal[] = [];


        const edges =
            graph.edges ??
            graph.dependencies ??
            [];



        const nodes =
            Array.from(
                new Set(
                    edges.flatMap(
                        edge => [
                            edge.sourceId
                        ]
                    )
                )
            );



        for(
            const nodeId of nodes
        ){


            const outgoing =
                edges.filter(
                    edge =>
                    edge.sourceId === nodeId
                );



            if(
                outgoing.length >= 3
            ){

                proposals.push({

                    sourceId:
                        nodeId,


                    action:
                        "EXTRACT_COMPONENT",


                    confidence:
                        "HIGH",


                    reason:
                        "node has excessive dependency fan-out",


                    affectedNodes:
                        outgoing.map(
                            edge =>
                            edge.targetId
                        ),


                    safe:true

                });

            }

        }



        return {

            proposals:
                Object.freeze(
                    proposals
                ),


            count:
                proposals.length,


            valid:true

        };

    }


}
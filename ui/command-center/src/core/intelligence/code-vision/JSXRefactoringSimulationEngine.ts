import {
    JSXSemanticDependencyGraph
} from "./JSXSemanticDependencyGraph";


import {
    JSXRefactorProposal
} from "./JSXRefactorProposal";


import {
    JSXRefactoringSimulation
} from "./JSXRefactoringSimulation";



export class JSXRefactoringSimulationEngine {



simulate(

    graph:JSXSemanticDependencyGraph,

    proposal:JSXRefactorProposal

):JSXRefactoringSimulation {



const dependencies =
    graph.edges ??
    graph.dependencies ??
    [];



const originalNodeCount =
    new Set(
        dependencies.flatMap(
            edge => [
                edge.sourceId,
                edge.targetId
            ]
        )
    ).size;



const removedDependencies =
    proposal.affectedNodes.length;



const projectedNodeCount =
    Math.max(
        1,
        originalNodeCount - removedDependencies + 1
    );



const result =
    removedDependencies <= dependencies.length
        ? "SAFE"
        : "BLOCKED";



return {


originalNodeCount,


projectedNodeCount,


removedDependencies,


addedDependencies:1,


result,


valid:true


};


}


}
import type { JSXSemanticDependencyGraph } from "./JSXSemanticDependencyGraph";
import type { JSXRefactorProposal } from "./JSXRefactorProposal";
import type { JSXRefactoringSimulation } from "./JSXRefactoringSimulation";


export class JSXRefactoringSimulationEngine {

    simulate(
        graph: JSXSemanticDependencyGraph,
        proposal: JSXRefactorProposal,
    ): JSXRefactoringSimulation {

        const dependencies =
            graph.edges;

        const originalNodeCount =
            new Set(
                dependencies.flatMap(
                    edge => [
                        edge.sourceId,
                        edge.targetId,
                    ],
                ),
            ).size;

        const removedDependencies =
            proposal.affectedNodes.length;

        const projectedNodeCount =
            Math.max(
                1,
                originalNodeCount - removedDependencies + 1,
            );

        const result =
            removedDependencies <= dependencies.length
                ? "SAFE"
                : "BLOCKED";

        return {

            originalNodeCount,

            projectedNodeCount,

            removedDependencies,

            addedDependencies: 1,

            result,

            safe:
                result === "SAFE"
                && proposal.safe === true,

            targetNodeId:
                proposal.sourceId,

            valid: true,

        };
    }
}

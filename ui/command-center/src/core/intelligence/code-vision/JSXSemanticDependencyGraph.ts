export interface JSXSemanticDependencyGraphNode {

    readonly id: string;

    readonly name: string;

    readonly dependencies: readonly string[];

    readonly dependents: readonly string[];
}


export interface JSXSemanticDependencyGraphEdge {

    readonly sourceId: string;

    readonly targetId: string;

    readonly type: "DEPENDENCY";
}


export interface JSXSemanticDependencyGraph {

    readonly nodes:
        Readonly<Record<string, JSXSemanticDependencyGraphNode>>;

    readonly edges:
        readonly JSXSemanticDependencyGraphEdge[];

    readonly valid: boolean;
}


export function createJSXSemanticDependencyGraph(
    nodes:
        Readonly<Record<string, JSXSemanticDependencyGraphNode>>,

    edges:
        readonly JSXSemanticDependencyGraphEdge[],
): JSXSemanticDependencyGraph {

    return Object.freeze({

        nodes:
            Object.freeze({
                ...nodes,
            }),

        edges:
            Object.freeze([
                ...edges,
            ]),

        valid:
            true,
    });
}

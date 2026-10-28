$ErrorActionPreference = "Stop"

$root = "src/core/intelligence/code-vision"


Write-Host ""
Write-Host "======================================"
Write-Host "MCK-EYE-INTELLIGENCE-002.5"
Write-Host "IMPLEMENT DEPENDENCY GRAPH REASONING"
Write-Host "======================================"



$graph = @'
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
'@



Set-Content `
"$root/JSXSemanticDependencyGraph.ts" `
$graph `
-Encoding UTF8



$builder = @'
import {
    JSXSemanticDependencyGraph,
    JSXSemanticDependencyGraphNode,
    JSXSemanticDependencyGraphEdge,
    createJSXSemanticDependencyGraph,
} from "./JSXSemanticDependencyGraph";


export interface JSXSemanticDependencyInput {

    readonly sourceId:string;

    readonly targetId:string;
}



export class JSXSemanticDependencyGraphBuilder {


build(
    dependencies:
        readonly JSXSemanticDependencyInput[],
): JSXSemanticDependencyGraph {


const nodes:
Record<string, JSXSemanticDependencyGraphNode>
=
{};


const edges:
JSXSemanticDependencyGraphEdge[]
=
[];



for(
const dependency of dependencies
){


if(!nodes[dependency.sourceId]){

nodes[dependency.sourceId]={
id:dependency.sourceId,
name:dependency.sourceId,
dependencies:[],
dependents:[],
};

}



if(!nodes[dependency.targetId]){

nodes[dependency.targetId]={
id:dependency.targetId,
name:dependency.targetId,
dependencies:[],
dependents:[],
};

}



edges.push({

sourceId:
dependency.sourceId,

targetId:
dependency.targetId,

type:
"DEPENDENCY",

});



nodes[dependency.sourceId]={

...nodes[dependency.sourceId],

dependencies:[

...nodes[dependency.sourceId]
.dependencies,

dependency.targetId,

],

};



nodes[dependency.targetId]={

...nodes[dependency.targetId],

dependents:[

...nodes[dependency.targetId]
.dependents,

dependency.sourceId,

],

};


}



return createJSXSemanticDependencyGraph(
nodes,
edges,
);

}


}
'@



Set-Content `
"$root/JSXSemanticDependencyGraphBuilder.ts" `
$builder `
-Encoding UTF8



Write-Host ""
Write-Host "IMPLEMENTATION COMPLETE"
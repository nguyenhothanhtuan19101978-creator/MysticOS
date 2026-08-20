import {
    createJSXSemanticDependencyGraph,
} from "./JSXSemanticDependencyGraph";

import type {
    JSXSemanticDependencyGraph,
    JSXSemanticDependencyGraphNode,
    JSXSemanticDependencyGraphEdge,
} from "./JSXSemanticDependencyGraph";


export interface JSXSemanticDependencyInput {

    readonly sourceId: string;

    readonly targetId: string;

    readonly type?: string;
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




import type { ASTNode } from "./ASTNode";



export interface ASTSemanticContext {


file:string;


nodes:ASTNode[];


imports:string[];


components:string[];


}



export function createASTContext(

file:string,

nodes:ASTNode[]

):ASTSemanticContext {


return {


file,


nodes,


imports:

nodes

.filter(
n=>n.type==="IMPORT"
)

.map(
n=>n.name
),



components:

nodes

.filter(
n=>n.type==="COMPONENT"
)

.map(
n=>n.name
)


};


}
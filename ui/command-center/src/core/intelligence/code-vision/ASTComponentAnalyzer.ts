import type { ASTNode } from "./ASTNode";



export class ASTComponentAnalyzer {



analyze(

nodes:ASTNode[]

){


return nodes.filter(

node=>

node.type==="FUNCTION"

||
node.type==="JSX"

);


}


}
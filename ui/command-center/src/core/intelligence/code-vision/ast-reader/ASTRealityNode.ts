import type {
    ASTNodeType
}
from "./ASTNodeType";


export interface ASTRealityNode {


    type:ASTNodeType;


    name:string;


    children:
        ASTRealityNode[];


    location:number;


}
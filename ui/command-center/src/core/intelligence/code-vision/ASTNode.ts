export type ASTNodeType =
    | "COMPONENT"
    | "IMPORT"
    | "FUNCTION"
    | "HOOK"
    | "JSX"
    | "UNKNOWN";


export interface ASTNode {


    type:ASTNodeType;


    name:string;


    file:string;


    children:string[];


}
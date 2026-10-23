export interface ComponentNode {

    name:string;

    file:string;


    type:
        | "COMPONENT"
        | "RUNTIME"
        | "UI";


}
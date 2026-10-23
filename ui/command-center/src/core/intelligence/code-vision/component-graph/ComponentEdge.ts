export interface ComponentEdge {


    from:string;


    to:string;


    relationship:
        | "RENDERS"
        | "IMPORTS";


}
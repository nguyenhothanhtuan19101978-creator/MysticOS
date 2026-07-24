// src/core/interaction/InteractionTarget.ts


export interface InteractionTarget {


    id:string;


    type:
        | "portal"
        | "object"
        | "entity"
        | "space";


    name:string;


    action?:string;


    metadata?:Record<
        string,
        unknown
    >;


}
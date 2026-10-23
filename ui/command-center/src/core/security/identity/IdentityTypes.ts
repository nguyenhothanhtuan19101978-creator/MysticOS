export type IdentityType =

    | "FOUNDER"
    | "COUNCIL"
    | "AGENT"
    | "SERVICE"
    | "EXTERNAL";




export interface IdentityContext {


    id:string;


    type:IdentityType;


    name:string;


    source:string;


    verified:boolean;


    createdAt:number;


}

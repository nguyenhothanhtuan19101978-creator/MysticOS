// src/core/governance/Policy.ts


export interface Policy {


    id:string;


    name:string;


    rules:string[];


    scope:string;


    active:boolean;


    timestamp:number;


}
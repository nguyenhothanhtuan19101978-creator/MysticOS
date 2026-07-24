// src/core/learning/Experience.ts


export interface Experience {


    id:string;


    entityId:string;


    action:string;


    result:string;


    success:boolean;


    reward:number;


    timestamp:number;


}
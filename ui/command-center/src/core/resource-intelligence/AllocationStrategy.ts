// src/core/resource-intelligence/AllocationStrategy.ts


export interface AllocationDecision {


    resourceId:string;


    allocated:number;


    priority:number;


}





export class AllocationStrategy {



allocate(

    resourceId:string,

    amount:number,

    priority:number

):AllocationDecision {



    return {


        resourceId,


        allocated:amount,


        priority



    };



}



}
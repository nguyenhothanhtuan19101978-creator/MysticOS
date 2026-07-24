// src/core/agent-intelligence/RoleOptimizer.ts


export interface RoleAssignment {


    agentId:string;


    role:string;


    priority:number;


}





export class RoleOptimizer {



assign(

    agentId:string,

    role:string,

    priority:number

):RoleAssignment {



    return {


        agentId,


        role,


        priority



    };



}



}
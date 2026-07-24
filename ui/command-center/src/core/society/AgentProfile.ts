// src/core/society/AgentProfile.ts


import type {

    AgentRole

}

from "./AgentRole";





export interface AgentProfile {



id:string;



name:string;



role:AgentRole;



description:string;



active:boolean;



}
// src/core/network/AgentMessage.ts


export interface AgentMessage {


    id:string;


    from:string;


    to:string;


    type:string;


    payload:unknown;


    timestamp:number;


}
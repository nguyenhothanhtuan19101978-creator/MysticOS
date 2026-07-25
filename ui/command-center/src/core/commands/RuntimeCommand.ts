// src/core/commands/RuntimeCommand.ts


export interface RuntimeCommand {


    id:string;


    type:string;


    source:string;


    timestamp:number;


    payload?:unknown;


}
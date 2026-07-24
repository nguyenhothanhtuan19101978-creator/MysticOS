// src/core/world-simulation/SimulationEvent.ts


export interface SimulationEvent {


    id:string;


    type:string;


    payload:unknown;


    tick:number;


}
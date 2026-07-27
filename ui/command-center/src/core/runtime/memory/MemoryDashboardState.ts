// src/core/runtime/memory/MemoryDashboardState.ts


export interface MemoryDashboardState {


    healthScore:number;


    learningStatus:string;


    evolutionStatus:string;


    activityCount:number;


    lastUpdate:number;


}






export const emptyMemoryDashboardState:

MemoryDashboardState = {


    healthScore:0,


    learningStatus:"idle",


    evolutionStatus:"idle",


    activityCount:0,


    lastUpdate:Date.now()


};
import type {
    ArchitectureGuardianState
}
from "./ArchitectureGuardianState";


import type {
    ArchitectureThreat
}
from "./ArchitectureThreat";



export interface ArchitectureGuardianReport {


    state:
        ArchitectureGuardianState;



    threats:
        ArchitectureThreat[];



    healthScore:number;



    generatedAt:string;



}
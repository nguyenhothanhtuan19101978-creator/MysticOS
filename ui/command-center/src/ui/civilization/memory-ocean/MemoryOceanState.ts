export type MemoryOceanDepth =

    | "SURFACE"
    | "DEEP"
    | "INFINITE";


export interface MemoryOceanState {

    depth:MemoryOceanDepth;

    activeMemory:string;

    consciousnessLevel:number;

    memoryWaves:number;

}



export const CurrentMemoryOcean:

MemoryOceanState =

{

depth:
"DEEP",

activeMemory:
"Founder Civilization Knowledge",

consciousnessLevel:
98,

memoryWaves:
120

};

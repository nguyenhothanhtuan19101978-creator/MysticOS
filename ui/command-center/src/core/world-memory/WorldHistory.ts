// src/core/world-memory/WorldHistory.ts


import type {

    MemoryRecord

}

from "./MemoryRecord";





export interface WorldHistory {


    worldId:string;


    records:MemoryRecord[];


}
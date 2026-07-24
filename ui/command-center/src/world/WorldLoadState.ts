// src/core/world/WorldLoadState.ts


export type WorldLoadStatus =

    | "unloaded"

    | "loading"

    | "ready"

    | "active"

    | "error";




export interface WorldLoadState {


    worldId:string;


    status:WorldLoadStatus;


    loadedAt:number | null;


}
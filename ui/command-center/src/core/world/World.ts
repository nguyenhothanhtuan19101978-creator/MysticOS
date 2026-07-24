// src/core/world/World.ts


export interface World {


    /**
     * Unique identity
     */
    id:string;



    /**
     * Display name
     */
    name:string;



    /**
     * World description
     */
    description?:string;



    /**
     * World category
     */
    type?:
        | "system"
        | "knowledge"
        | "ai"
        | "command"
        | "simulation";



    /**
     * Portal connections
     */
    portals?: string[];



    /**
     * Runtime state
     */
    state?:
        | "offline"
        | "loading"
        | "online";



}
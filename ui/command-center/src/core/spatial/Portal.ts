// src/core/spatial/Portal.ts


export interface Portal {


    /**
     * Unique portal identity
     */
    id:string;



    /**
     * Portal display name
     */
    name:string;



    /**
     * Source world
     */
    fromWorld:string;



    /**
     * Destination world
     */
    toWorld:string;



    /**
     * Portal status
     */
    state?:
        | "closed"
        | "open";



}
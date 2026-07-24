// src/core/spatial/SpatialNavigator.ts


import {
    portalManager
} from "./PortalManager";


import {
    portalGraph
} from "./PortalNetwork";


import {
    worldService
} from "../services";



export class SpatialNavigator {



    private history:
        string[];



    constructor(){


        this.history =
            [];


    }



    /**
     * Travel between worlds
     */
    travel(
        fromWorld:string,
        toWorld:string
    ):boolean {


        console.log(
            "🚶 Navigation Request:",
            fromWorld,
            "→",
            toWorld
        );



        const route =
            portalGraph.findRoute(
                fromWorld,
                toWorld
            );



        if(!route){


            console.warn(
                "🚫 Route unavailable"
            );


            return false;

        }



        const allowed =
            portalManager.openPortal(
                fromWorld,
                toWorld
            );



        if(!allowed){

            return false;

        }



        worldService.enterWorld(
            toWorld
        );



        this.history.push(
            toWorld
        );



        console.log(
            "🌌 Arrived:",
            toWorld
        );


        return true;


    }



    /**
     * Current navigation history
     */
    getHistory(){

        return this.history;

    }

    /**
     * Current Space
     * Compatibility API for SpatialContext
     */
    getCurrentSpace(){

        if(
            this.history.length === 0
        ){

            return null;

        }


        return this.history[
            this.history.length - 1
        ];

    }



    /**
     * Move To Space
     * Compatibility API
     */
    moveTo(
        spaceId:string
    ):boolean {


        const current =
            this.getCurrentSpace();



        if(!current){

            console.warn(
                "No current space"
            );


            return false;

        }



        return this.travel(
            current,
            spaceId
        );


    }
}

export const spatialNavigator =
    new SpatialNavigator();
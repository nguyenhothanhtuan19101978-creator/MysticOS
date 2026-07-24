// src/core/spatial/PortalManager.ts


import type {
    Portal
} from "./Portal";



export class PortalManager {


    private portals:
        Map<string, Portal>;



    constructor(){

        this.portals =
            new Map();

    }



    register(
        portal: Portal
    ): void {


        this.portals.set(
            portal.id,
            portal
        );


        console.log(
            "🚪 Portal Registered:",
            portal.name
        );

    }



    get(
        id:string
    ): Portal | undefined {


        return this.portals.get(
            id
        );

    }



    list(): Portal[] {


        return Array.from(
            this.portals.values()
        );

    }



    open(
        id:string
    ): void {


        const portal =
            this.portals.get(id);


        if(!portal){

            throw new Error(
                `Portal not found: ${id}`
            );

        }


        portal.state =
            "open";


    }



    close(
        id:string
    ): void {


        const portal =
            this.portals.get(id);


        if(portal){

            portal.state =
                "closed";

        }

    }



    /**
     * Spatial Navigation API
     *
     * Connect World A -> World B
     */
    openPortal(
        fromWorld:string,
        toWorld:string
    ): boolean {


        const portal =
            Array.from(
                this.portals.values()
            )
            .find(
                p =>
                p.fromWorld === fromWorld
                &&
                p.toWorld === toWorld
            );



        if(!portal){

            console.warn(
                "🚫 Portal route unavailable:",
                fromWorld,
                "→",
                toWorld
            );


            return false;

        }



        portal.state =
            "open";



        console.log(
            "🚪 Portal Activated:",
            portal.name
        );


        return true;

    }



    closePortal(
        id:string
    ): void {


        this.close(
            id
        );

    }



}



// Singleton

export const portalManager =
    new PortalManager();
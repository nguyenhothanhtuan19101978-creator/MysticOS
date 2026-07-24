// src/core/spatial/PortalGraph.ts


import type {
    Portal
} from "./Portal";



export class PortalGraph {



    private connections:
        Map<string, Portal[]>;



    constructor(){


        this.connections =
            new Map();


    }



    /**
     * Add portal connection
     */
    addPortal(
        portal: Portal
    ):void {


        const list =
            this.connections.get(
                portal.fromWorld
            )
            ||
            [];



        list.push(
            portal
        );



        this.connections.set(
            portal.fromWorld,
            list
        );


        console.log(
            "🌐 Portal Graph Link:",
            portal.fromWorld,
            "→",
            portal.toWorld
        );


    }



    /**
     * Get routes from world
     */
    getConnections(
        worldId:string
    ):Portal[]{


        return (
            this.connections.get(
                worldId
            )
            ||
            []
        );


    }



    /**
     * Find direct route
     */
    findRoute(
        from:string,
        to:string
    ):Portal | undefined {


        const routes =
            this.getConnections(
                from
            );



        return routes.find(
            portal =>
            portal.toWorld === to
        );


    }



    /**
     * List graph
     */
    list(){


        return this.connections;


    }



}

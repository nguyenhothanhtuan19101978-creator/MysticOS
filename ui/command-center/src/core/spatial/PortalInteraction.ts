// src/core/spatial/PortalInteraction.ts


import type {
    PortalState
}
from "./PortalState";



class PortalInteraction {



    private portals:
        Map<string, PortalState>;



    constructor(){


        this.portals =
            new Map();


    }





    registerPortal(
        id:string,
        target:string
    ){


        this.portals.set(

            id,

            {

                id,

                target,

                status:"idle",

                activatedAt:null

            }

        );


    }





    hover(
        id:string
    ){


        const portal =
            this.portals.get(id);



        if(!portal)
            return;



        portal.status =
            "hover";


    }






    activate(
        id:string
    ):PortalState | undefined{


        const portal =
            this.portals.get(id);



        if(!portal)
            return;



        portal.status =
            "active";



        portal.activatedAt =
            Date.now();



        return portal;


    }





    open(
        id:string
    ){


        const portal =
            this.portals.get(id);



        if(!portal)
            return;



        portal.status =
            "opening";


    }






    getPortal(
        id:string
    ){


        return this.portals.get(id);


    }



}



export const portalInteraction =
    new PortalInteraction();
// src/core/spatial/PortalTravel.ts


import {
    portalInteraction
}
from "./PortalInteraction";



export interface TravelResult {


    success:boolean;


    target:string | null;


}




class PortalTravel {


    

    travel(
        portalId:string
    ):TravelResult{


        const portal =
            portalInteraction
            .getPortal(portalId);



        if(!portal){

            return {

                success:false,

                target:null

            };

        }




        portal.status =
            "traveling";



        return {

            success:true,

            target:
            portal.target

        };


    }



}



export const portalTravel =
    new PortalTravel();
/**
 * Founder Placement Runtime Binding
 *
 * MCK-FOUNDER-SPACE-002.2
 *
 * Converts spatial placement
 * into UI runtime state.
 */


import type {
    FounderSpatialPlacementContract
}
from "./FounderSpacePlacementContract";



export interface FounderPlacementRuntimeState {


    id:string;


    visible:boolean;


    transform:{


        x:number;


        y:number;


        z:number;


    };


}



export class FounderPlacementRuntimeBinding {



    bind(

        placement:
        FounderSpatialPlacementContract

    ):

    FounderPlacementRuntimeState {


        return {


            id:
                placement.id,


            visible:
                placement.visible,


            transform:{


                x:
                    placement.position.x,


                y:
                    placement.position.y,


                z:
                    placement.position.z


            }


        };


    }


}

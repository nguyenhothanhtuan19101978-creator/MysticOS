import type { SpatialInteractionType } from "./SpatialInteractionGateway";
import {

spatialInteractionGateway

}

from "./SpatialInteractionGateway";



export function useSpatialInteraction(){



function interact(

objectId:string,

type: SpatialInteractionType,

payload?:unknown

){



spatialInteractionGateway.dispatch({


objectId,


type,


payload



});



}



return {


interact


};



}

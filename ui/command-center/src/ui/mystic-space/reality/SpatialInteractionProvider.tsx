import type {
    ReactNode
} from "react";

import {
    useEffect
} from "react";


import type {

SpatialInteractionEvent

}

from "./SpatialInteractionGateway";


import {

spatialInteractionGateway

}

from "./SpatialInteractionGateway";




interface Props {


children:ReactNode;


onInteraction?:

(

event:SpatialInteractionEvent

)=>void;


}




export function SpatialInteractionProvider({

children,

onInteraction

}:Props){



useEffect(()=>{


if(!onInteraction)

return;



return spatialInteractionGateway.subscribe(

onInteraction

);



},[onInteraction]);




return (

<>

{children}

</>

);


}



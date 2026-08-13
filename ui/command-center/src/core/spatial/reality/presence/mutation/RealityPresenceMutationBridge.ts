import type {
RealityEntityResponseState
}
from "../../interaction/response/RealityEntityResponseState";


import type {
RealityPresenceMutationState
}
from "./RealityPresenceMutationState";


export class RealityPresenceMutationBridge {


static mutate(
response:RealityEntityResponseState
):RealityPresenceMutationState{


return {

presenceId:
response.entityId,


previousState:
"manifested",


nextState:
response.changed
?"transitioning"
:"manifested",


intensityDelta:
response.changed
?0.1
:0,


changed:
response.changed,


timestamp:
Date.now()

};

}

}

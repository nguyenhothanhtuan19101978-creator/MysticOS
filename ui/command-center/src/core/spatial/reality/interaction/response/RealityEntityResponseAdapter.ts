import type {
RealityInteractionResult
}
from "../RealityInteractionResult";


import type {
RealityEntityResponseState
}
from "./RealityEntityResponseState";


export class RealityEntityResponseAdapter {


static adapt(
result:RealityInteractionResult
):RealityEntityResponseState{


return {

entityId:
result.entityId,


response:
"activated",


changed:
result.accepted,


timestamp:
result.timestamp

};

}

}

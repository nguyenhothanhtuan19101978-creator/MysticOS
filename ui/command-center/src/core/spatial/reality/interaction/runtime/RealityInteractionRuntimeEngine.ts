import type {
RealityInteractionIntent
}
from "../RealityInteractionIntent";


import type {
RealityInteractionResult
}
from "../RealityInteractionResult";


export class RealityInteractionRuntimeEngine {


execute(
intent:RealityInteractionIntent
):RealityInteractionResult{


return {

entityId:
intent.entityId,


accepted:true,


state:
"processed",


timestamp:
Date.now()

};


}

}

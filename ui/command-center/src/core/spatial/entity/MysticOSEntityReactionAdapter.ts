import type {
MysticOSEntitySpatialReactionContract
}
from "./MysticOSEntitySpatialReactionContract";


export class MysticOSEntityReactionAdapter {



react(
behavior:any
)
:MysticOSEntitySpatialReactionContract {


return {


entityId:
behavior.entityId,


visualEffect:
behavior.state,


auraIntensity:
behavior.intensity,


movementModifier:
behavior.intensity


};


}


}

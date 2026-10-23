import type {
MysticOSEntitySpatialReactionContract
}
from "./MysticOSEntitySpatialReactionContract";


export class MysticOSEntityReactionAdapter {



react(
behavior: { entityId: string; state: string; intensity: number }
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

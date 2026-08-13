import type {
RealityPresenceContract
}
from "../RealityPresenceContract";


import type {
RealityPresenceState
}
from "../RealityPresenceState";


export class RealityPresenceRuntimeBinding {


bind(
presence:RealityPresenceContract
):RealityPresenceState{


return {

presenceId:
presence.id,


active:
presence.visual.visible,


timestamp:
Date.now(),


contract:{

realmId:
presence.realmId,


state:
presence.state

}

};


}

}

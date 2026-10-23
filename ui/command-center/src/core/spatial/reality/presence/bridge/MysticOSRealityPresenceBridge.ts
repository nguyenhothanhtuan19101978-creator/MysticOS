import type {
RealityPresenceState
}
from "../RealityPresenceState";


export interface MysticOSPresenceState {

id:string;

realmId:string;

aura:number;

intensity:number;

active:boolean;

}



export class MysticOSRealityPresenceBridge {


static connect(
state:RealityPresenceState
):MysticOSPresenceState{


return {

id:
state.presenceId,


realmId:
state.contract.realmId,


aura:1,


intensity:1,


active:
state.active

};


}

}

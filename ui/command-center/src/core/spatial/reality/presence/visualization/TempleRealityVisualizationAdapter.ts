import type {
MysticOSPresenceState
}
from "../bridge/MysticOSRealityPresenceBridge";


export interface TempleRealityVisualizationState {


presenceId:string;

visible:boolean;

aura:number;

light:number;

realmId:string;

}



export class TempleRealityVisualizationAdapter {


static adapt(
presence:MysticOSPresenceState
):TempleRealityVisualizationState{


return {

presenceId:
presence.id,


visible:
presence.active,


aura:
presence.aura,


light:
presence.intensity,


realmId:
presence.realmId

};


}

}

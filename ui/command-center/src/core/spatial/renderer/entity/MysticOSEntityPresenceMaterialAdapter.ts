import type {
MysticOSEntityPresenceAuraContract
}
from "./MysticOSEntityPresenceAuraContract";


export class MysticOSEntityPresenceMaterialAdapter {


project(
aura:MysticOSEntityPresenceAuraContract
){


return {


entityId:aura.entityId,


emission:aura.intensity,


visualState:
aura.active
?
"alive"
:
"idle"


};


}


}

import type {
MysticOSEntityZoneBindingContract
}
from "./MysticOSEntityZoneBindingContract";


export class MysticOSIntelligentZoneResolver {


resolve(
entityId:string,
context:string
)
:MysticOSEntityZoneBindingContract {


return {


entityId,


zoneId:
context === "presence"
?
"presence-zone"
:
"temple-core",


priority:
1,


reason:
"runtime-context"


};


}


}

import type {
MysticOSEntityAdaptationRuleContract
}
from "./MysticOSEntityAdaptationRuleContract";


export class MysticOSEntityIntelligenceAdaptationAdapter {



adapt(
state:any
)
:MysticOSEntityAdaptationRuleContract {


return {


entityId:
state.entityId,


geometryScale:
1 + state.awareness,


auraMultiplier:
state.awareness,


lightResponse:
state.awareness


};


}


}

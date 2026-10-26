export class MysticOSRealityEmergentBehaviorProjection {



project(
decisions:Array<Record<string, unknown>>
){

return {


behaviors:
decisions.map(
item=>item.effect
),


state:
"emergent"


};


}


}

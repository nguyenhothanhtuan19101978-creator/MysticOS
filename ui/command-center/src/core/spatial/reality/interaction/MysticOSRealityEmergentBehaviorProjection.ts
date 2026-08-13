export class MysticOSRealityEmergentBehaviorProjection {



project(
decisions:any[]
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

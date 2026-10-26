export class MysticOSRealityStateMaterialAdapter {



adapt(
state:{ stability: number; energy: number; presence: unknown }
){

return {


roughness:
state.stability ?? 0.5,


metallic:
state.energy ?? 0.2,


opacity:
state.presence ?? 1,


state:
"reality-bound"


};


}


}

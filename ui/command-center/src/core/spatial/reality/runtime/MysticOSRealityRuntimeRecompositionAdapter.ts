export class MysticOSRealityRuntimeRecompositionAdapter {



recompose(
reality:any,
updates:any[]
){

return {


realityId:
reality.id,


layers:
reality.layers,


updates:
updates.length,


state:
"recomposed"


};


}


}

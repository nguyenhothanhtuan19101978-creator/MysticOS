export class MysticOSRendererEngineProjection {



project(
engine:any
){

return {


engine:
engine.engineId,


version:
engine.version,


state:
engine.active
?
"engine-online"
:
"engine-offline"


};


}


}

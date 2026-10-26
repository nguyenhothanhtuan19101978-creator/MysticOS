export class MysticOSRendererEngineProjection {



project(
engine:{ engineId: string; version: string; active: boolean }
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

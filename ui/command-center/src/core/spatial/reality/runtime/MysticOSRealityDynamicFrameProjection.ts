export class MysticOSRealityDynamicFrameProjection {



project(
runtime:{ realityId: string; state: unknown }
){

return {


realityId:
runtime.realityId,


state:
runtime.state,


ready:true


};


}


}

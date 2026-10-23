export class MysticOSRealityKernelProjection {



project(
kernel:any
){

return {


id:
kernel.realityId,


layers:
kernel.layers,


state:
kernel.runtimeState,


ready:
kernel.active


};


}


}

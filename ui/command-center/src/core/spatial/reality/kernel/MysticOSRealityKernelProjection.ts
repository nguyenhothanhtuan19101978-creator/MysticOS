export class MysticOSRealityKernelProjection {



project(
kernel:{ realityId: string; layers: Array<Record<string, unknown>>; runtimeState: string; active: boolean }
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

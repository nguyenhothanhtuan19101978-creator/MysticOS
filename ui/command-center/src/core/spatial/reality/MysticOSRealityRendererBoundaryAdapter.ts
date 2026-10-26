export class MysticOSRealityRendererBoundaryAdapter {



project(
composition:{ layers: Array<Record<string, unknown>> }
){

return {


renderer:
"unified-reality-renderer",


layers:
composition.layers,


ready:true


};


}


}

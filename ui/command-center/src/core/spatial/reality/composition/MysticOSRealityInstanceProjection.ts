export class MysticOSRealityInstanceProjection {



project(
instance:any
){

return {


realityId:
instance.id,


layerCount:
instance.layers.length,


state:
instance.state,


ready:
instance.active


};


}


}

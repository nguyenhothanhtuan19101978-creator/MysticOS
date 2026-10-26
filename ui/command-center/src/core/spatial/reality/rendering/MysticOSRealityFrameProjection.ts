export class MysticOSRealityFrameProjection {



project(
 sequence:{ sequence: Array<{ layer: unknown }> }
){

return {


frameId:
"reality-frame",


layers:
sequence.sequence.map(
item=>item.layer
),


ready:true


};


}


}

export class MysticOSRealityFrameProjection {



project(
sequence:any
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

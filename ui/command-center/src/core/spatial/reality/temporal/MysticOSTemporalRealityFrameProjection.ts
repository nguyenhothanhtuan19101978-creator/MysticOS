export class MysticOSTemporalRealityFrameProjection {



project(
temporal:any
){

return {


past:
temporal.past.length,


current:
temporal.current,


future:
"predicted",


ready:true


};


}


}

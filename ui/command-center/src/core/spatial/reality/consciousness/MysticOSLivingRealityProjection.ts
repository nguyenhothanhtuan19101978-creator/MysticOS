export class MysticOSLivingRealityProjection {


project(
sync:any
){

return {


realityId:
sync.realityId,


presence:
sync.presenceLevel,


state:
sync.synchronized
?
"living"
:
"static"


};


}


}

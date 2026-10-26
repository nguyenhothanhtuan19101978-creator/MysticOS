export class MysticOSLivingRealityProjection {


project(
sync:{ realityId: string; presenceLevel: number; synchronized: boolean }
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

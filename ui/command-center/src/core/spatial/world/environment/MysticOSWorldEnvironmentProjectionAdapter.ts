export class MysticOSWorldEnvironmentProjectionAdapter {


project(
lighting:any,
atmosphere:any
){

return {


lighting:{


intensity:
lighting.intensity,


ambient:
lighting.ambientLevel


},


atmosphere:{


state:
atmosphere.state,


density:
atmosphere.density


}


};


}


}

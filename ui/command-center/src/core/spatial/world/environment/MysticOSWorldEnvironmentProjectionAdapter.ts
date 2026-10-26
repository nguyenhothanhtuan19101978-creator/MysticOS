export class MysticOSWorldEnvironmentProjectionAdapter {


project(
lighting:{ intensity: number; ambientLevel: number },
atmosphere:{ state: unknown; density: number }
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

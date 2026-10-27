export interface RealitySubsystem {


update():void;


}



export class RealityWorldCoordinator {



private systems:RealitySubsystem[];



constructor(

systems:RealitySubsystem[]

){


this.systems = systems;


}



run(){


this.systems.forEach(

system => system.update()

);


}


}


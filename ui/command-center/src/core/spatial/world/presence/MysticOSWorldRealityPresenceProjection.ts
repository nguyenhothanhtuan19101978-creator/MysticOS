export class MysticOSWorldRealityPresenceProjection {


project(
world:any
){

return {


worldId:
world.worldId,


state:
world.presenceState,


energy:
world.intensity,


visible:
world.visible


};


}


}

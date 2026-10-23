export class MysticOSWorldRealityPresenceProjection {


project(
world: { worldId: string; presenceState: string; intensity: number; visible: boolean }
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

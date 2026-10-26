export class MysticOSWorldPresenceSurfaceAdapter {


project(
presence:{ state: unknown; energy: number; visible: boolean }
){

return {


surface:
"mystic-temple",


presence:
presence.state,


intensity:
presence.energy,


active:
presence.visible


};


}


}

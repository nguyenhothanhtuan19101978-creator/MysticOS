export class MysticOSWorldPresenceSurfaceAdapter {


project(
presence:any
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

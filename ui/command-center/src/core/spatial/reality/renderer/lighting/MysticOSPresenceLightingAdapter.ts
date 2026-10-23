export class MysticOSPresenceLightingAdapter {


adapt(
presence:any
){

return {


intensity:
presence.level ?? 0.5,


mode:
"presence-driven"


};


}


}

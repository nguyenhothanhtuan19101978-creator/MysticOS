export class MysticOSPresenceLightingAdapter {


adapt(
presence:{ level: number }
){

return {


intensity:
presence.level ?? 0.5,


mode:
"presence-driven"


};


}


}

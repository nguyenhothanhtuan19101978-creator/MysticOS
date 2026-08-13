export class MysticOSLivingWorldPresenceBinding {


bind(
presence:any
){

return {


type:
"living-world-presence",


worldId:
presence.worldId,


connected:
true


};


}


}

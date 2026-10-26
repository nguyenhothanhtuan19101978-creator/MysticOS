export class MysticOSLivingWorldPresenceBinding {


bind(
presence:{ worldId: string }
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

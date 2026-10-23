export class MysticOSRealityPresenceSynchronizationAdapter {



project(
presence:any
){

return {


presenceLevel:
presence.intensity ?? 0,


state:
"presence-synchronized"


};


}


}

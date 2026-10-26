export class MysticOSRealityPresenceSynchronizationAdapter {



project(
presence:{ intensity: number }
){

return {


presenceLevel:
presence.intensity ?? 0,


state:
"presence-synchronized"


};


}


}

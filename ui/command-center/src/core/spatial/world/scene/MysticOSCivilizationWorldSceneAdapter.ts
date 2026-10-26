export class MysticOSCivilizationWorldSceneAdapter {


create(
world:{ id: unknown }
){

return {


id:
`world-${world.id}`,


type:
"civilization-world",


children:
[],


visible:true


};


}


}

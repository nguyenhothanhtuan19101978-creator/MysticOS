export class MysticOSCivilizationWorldSceneAdapter {


create(
world:any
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

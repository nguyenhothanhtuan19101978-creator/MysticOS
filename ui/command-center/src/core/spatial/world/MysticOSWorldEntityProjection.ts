export class MysticOSWorldEntityProjection {


project(
world:any
){

return {


worldId:
world.id,


zones:
world.zones,


entities:
world.entities,


state:
"spatialized"


};


}


}

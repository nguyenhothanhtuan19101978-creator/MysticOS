export class MysticOSWorldEntityProjection {


project(
world:{ id: unknown; zones: Array<Record<string, unknown>>; entities: Array<Record<string, unknown>> }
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

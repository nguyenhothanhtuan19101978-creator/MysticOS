import type {
MysticOSSpatialWorldContract
}
from "./MysticOSSpatialWorldContract";


export class MysticOSSpatialWorldRuntime {


private worlds =
new Map<
string,
MysticOSSpatialWorldContract
>();



create(
world:MysticOSSpatialWorldContract
){

this.worlds.set(
world.id,
world
);

}



get(
id:string
){

return this.worlds.get(id);

}



all(){

return Array.from(
this.worlds.values()
);

}


}

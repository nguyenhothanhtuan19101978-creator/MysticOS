import type {
MysticOSEntitySpatialPlacementContract
}
from "./MysticOSEntitySpatialPlacementContract";


export class MysticOSEntitySpatialPlacementRuntime {


private placements =
new Map<
string,
MysticOSEntitySpatialPlacementContract
>();



place(
placement:MysticOSEntitySpatialPlacementContract
){

this.placements.set(
placement.entityId,
placement
);

}



move(
entityId:string,
position:{
x:number;
y:number;
z:number;
}
){

const current =
this.placements.get(entityId);


if(!current){

return;

}


this.placements.set(
entityId,
{

...current,

position

}

);

}



get(
entityId:string
){

return this.placements.get(entityId);

}



all(){

return Array.from(
this.placements.values()
);

}


}

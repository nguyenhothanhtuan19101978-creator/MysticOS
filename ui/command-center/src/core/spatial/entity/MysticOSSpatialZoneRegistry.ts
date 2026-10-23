import type {
MysticOSSpatialZoneContract
}
from "./MysticOSSpatialZoneContract";


export class MysticOSSpatialZoneRegistry {


private zones =
new Map<string,MysticOSSpatialZoneContract>();



register(
zone:MysticOSSpatialZoneContract
){

this.zones.set(
zone.id,
zone
);

}



get(
id:string
){

return this.zones.get(id);

}



all(){

return Array.from(
this.zones.values()
);

}


}

import type {
MysticOSCivilizationZoneContract
}
from "./MysticOSCivilizationZoneContract";


export class MysticOSCivilizationZoneRuntime {


private zones =
new Map<
string,
MysticOSCivilizationZoneContract
>();



register(
zone:MysticOSCivilizationZoneContract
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

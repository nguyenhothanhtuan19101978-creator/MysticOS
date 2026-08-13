import type {
MysticOSEntityGeometryContract
}
from "./MysticOSEntityGeometryContract";


export class MysticOSEntityGeometryRuntime {


private geometries =
new Map<
string,
MysticOSEntityGeometryContract
>();



register(
geometry:MysticOSEntityGeometryContract
){

this.geometries.set(
geometry.entityId,
geometry
);

}



get(
entityId:string
){

return this.geometries.get(
entityId
);

}



all(){

return Array.from(
this.geometries.values()
);

}


}

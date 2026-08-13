import type {
MysticOSSpatialSurfaceContract
}
from "./MysticOSSpatialSurfaceContract";


export class MysticOSSpatialSurfaceRuntime {



private surfaces =
new Map<
string,
MysticOSSpatialSurfaceContract
>();



register(
surface:MysticOSSpatialSurfaceContract
){

this.surfaces.set(
surface.surfaceId,
surface
);

}



resolve(
id:string
){

return this.surfaces.get(
id
);

}



all(){

return Array.from(
this.surfaces.values()
);

}


}

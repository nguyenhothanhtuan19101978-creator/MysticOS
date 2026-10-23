import type {
MysticOSRenderSurfaceContract
}
from "./MysticOSRenderSurfaceContract";


export class MysticOSConcreteRenderSurfaceRuntime {



private surfaces =
new Map<
string,
MysticOSRenderSurfaceContract
>();



create(
surface:MysticOSRenderSurfaceContract
){

this.surfaces.set(
surface.surfaceId,
surface
);


return surface;

}



resize(
surfaceId:string,
width:number,
height:number
){

const surface =
this.surfaces.get(
surfaceId
);


if(!surface)
return;


surface.width = width;
surface.height = height;

}



resolve(
surfaceId:string
){

return this.surfaces.get(
surfaceId
);

}



}

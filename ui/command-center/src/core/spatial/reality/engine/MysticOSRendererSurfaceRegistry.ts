export class MysticOSRendererSurfaceRegistry {



private surfaces =
new Map<string,unknown>();



register(
id:string,
surface:unknown
){

this.surfaces.set(
id,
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


}

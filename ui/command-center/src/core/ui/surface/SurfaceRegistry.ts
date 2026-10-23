import type {
    SurfaceDefinition
}
from "./SurfaceContract";


class SurfaceRegistry {


    private surfaces =
        new Map<string, SurfaceDefinition>();


    register(
        surface:SurfaceDefinition
    ){

        this.surfaces.set(
            surface.id,
            surface
        );

    }



    get(
        id:string
    ){

        return this.surfaces.get(id);

    }



    list(){

        return Array.from(
            this.surfaces.values()
        );

    }


}


export const surfaceRegistry =
    new SurfaceRegistry();
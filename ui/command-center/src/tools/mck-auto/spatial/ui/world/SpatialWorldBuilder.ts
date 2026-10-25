import type { SpatialWorld } from "./SpatialWorld";


export class SpatialWorldBuilder {


    create(
        id:string,
        name:string
    ):
        SpatialWorld {


        return {

            id,

            name,

            scenes:[],

            activeScene:null

        };

    }

}
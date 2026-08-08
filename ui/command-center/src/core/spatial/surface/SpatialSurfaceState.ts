import type {
    SpatialSurfaceContract
} from "./SpatialSurfaceContract";



export class SpatialSurfaceState {


    create(
        worlds:
            string[]
    ):
        SpatialSurfaceContract {


        return {


            active:
                true,


            worlds:
                worlds.map(
                    world => ({

                        id:
                            world,


                        name:
                            world,


                        status:
                            "ONLINE",


                        entities:
                            0

                    })
                ),


            timestamp:
                Date.now()

        };

    }

}
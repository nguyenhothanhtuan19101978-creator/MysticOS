import type {
    SpatialRendererGatewayContract
}
from "./SpatialRendererGatewayContract";


export interface SpatialRendererRuntimeSnapshot {

    runtimeId:
        string;

    sceneId:
        string;

    entityCount:
        number;

    renderable:
        boolean;

}



export class SpatialRendererGatewayProvider {


    private readonly snapshot:
        SpatialRendererRuntimeSnapshot;



    constructor(
        snapshot:
            SpatialRendererRuntimeSnapshot
    ) {

        this.snapshot =
            snapshot;

    }



    provide():
        SpatialRendererGatewayContract {


        return {

            gatewayId:
                "spatial-renderer-gateway",


            runtimeId:
                this.snapshot.runtimeId,


            sceneId:
                this.snapshot.sceneId,


            state:
                this.snapshot.renderable
                    ? "ready"
                    : "unavailable",


            renderable:
                this.snapshot.renderable,


            entityCount:
                this.snapshot.entityCount

        };

    }

}

import type {
    SpatialRendererGatewayContract
}
from "../gateway/SpatialRendererGatewayContract";

import type {
    SpatialRenderingSurfaceContract
}
from "./SpatialRenderingSurfaceContract";


export class SpatialRenderingSurfaceProvider {

    private readonly gateway:
        SpatialRendererGatewayContract;


    constructor(
        gateway:
            SpatialRendererGatewayContract
    ) {

        this.gateway =
            gateway;

    }


    provide():
        SpatialRenderingSurfaceContract {

        return {

            surfaceId:
                "founder-spatial-rendering-surface",

            gatewayId:
                this.gateway.gatewayId,

            sceneId:
                this.gateway.sceneId,

            state:
                this.gateway.state,

            renderable:
                this.gateway.renderable,

            entityCount:
                this.gateway.entityCount

        };

    }

}

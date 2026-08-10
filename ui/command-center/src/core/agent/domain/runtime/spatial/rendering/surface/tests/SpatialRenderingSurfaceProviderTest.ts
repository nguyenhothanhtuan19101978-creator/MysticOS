import {
    SpatialRendererGatewayProvider
}
from "../../gateway/SpatialRendererGatewayProvider";

import {
    SpatialRenderingSurfaceProvider
}
from "../SpatialRenderingSurfaceProvider";


const gatewayProvider =
    new SpatialRendererGatewayProvider({

        runtimeId:
            "spatial-rendering-runtime",

        sceneId:
            "founder-spatial-command-scene",

        entityCount:
            25,

        renderable:
            true

    });


const gateway =
    gatewayProvider.provide();


const surfaceProvider =
    new SpatialRenderingSurfaceProvider(
        gateway
    );


const surface =
    surfaceProvider.provide();


if (
    surface.surfaceId !==
        "founder-spatial-rendering-surface"
) {

    throw new Error(
        "Spatial rendering surface identity failed"
    );

}


if (
    surface.gatewayId !==
        "spatial-renderer-gateway"
) {

    throw new Error(
        "Spatial gateway propagation failed"
    );

}


if (
    surface.sceneId !==
        "founder-spatial-command-scene"
) {

    throw new Error(
        "Spatial scene propagation failed"
    );

}


if (
    surface.state !==
        "ready"
) {

    throw new Error(
        "Spatial surface state failed"
    );

}


if (
    surface.renderable !==
        true
) {

    throw new Error(
        "Spatial renderability propagation failed"
    );

}


if (
    surface.entityCount !==
        25
) {

    throw new Error(
        "Spatial entity aggregation failed"
    );

}


console.log(
    "SpatialRenderingSurfaceProviderTest PASS",
    surface
);

import {
    SpatialRendererGatewayProvider
}
from "../SpatialRendererGatewayProvider";


const provider =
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
    provider.provide();



if (
    gateway.state !== "ready"
    ||
    gateway.sceneId !==
        "founder-spatial-command-scene"
    ||
    gateway.renderable !== true
) {

    throw new Error(
        "SpatialRendererGatewayProviderTest FAILED"
    );

}



console.log(
    "SpatialRendererGatewayProviderTest PASS",
    gateway
);

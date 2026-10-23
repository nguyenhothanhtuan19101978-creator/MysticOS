/**
 * MCK-SPACE-003.5
 *
 * Spatial Capability Provider Test
 */


import {
    SpatialCapabilityProvider
} from "../SpatialCapabilityProvider";



const desktopProvider =
    new SpatialCapabilityProvider({

        deviceClass:
            "desktop"

    });



const mobileProvider =
    new SpatialCapabilityProvider({

        deviceClass:
            "mobile"

    });



const desktop =
    desktopProvider.provide();



const mobile =
    mobileProvider.provide();



if (
    desktop.spatialLevel !==
    "full"
) {

    throw new Error(
        "Desktop spatial capability failed"
    );

}



if (
    mobile.spatialLevel !==
    "adaptive"
) {

    throw new Error(
        "Mobile spatial capability failed"
    );

}



if (
    mobile.interactionMode !==
    "touch"
) {

    throw new Error(
        "Mobile interaction boundary failed"
    );

}



console.log(
    "SpatialCapabilityProviderTest PASS",
    {
        desktop,
        mobile
    }
);

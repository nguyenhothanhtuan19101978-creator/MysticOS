import {
    SpatialAdaptiveRenderer
}
from "../SpatialAdaptiveRenderer";



export function runSpatialAdaptiveRendererTest():

boolean {


    const renderer =
        new SpatialAdaptiveRenderer();



    const result =
        renderer.adapt(

            10,

            {

                maxNodes:
                    100,


                targetQuality:
                    0.95,


                adaptive:
                    true

            }

        );



    return (

        result.mode ===
        "ADAPTIVE"

    );

}
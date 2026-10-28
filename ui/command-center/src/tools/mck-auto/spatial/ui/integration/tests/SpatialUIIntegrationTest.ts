import { SpatialUIIntegration }
from "../SpatialUIIntegration";



export function runSpatialUIIntegrationTest():

boolean {


    const integration =
        new SpatialUIIntegration();



    const result =
        integration.connect({

            surface: {

                id:
                    "command-center-spatial",


                name:
                    "MysticOS Spatial Command Center",


                render: {

                    success:
                        true,

                    nodes: []

                },


                active:
                    true

            },


            intelligenceState:
                "READY",


            timestamp:
                Date.now()

        });



    return result.connected;

}
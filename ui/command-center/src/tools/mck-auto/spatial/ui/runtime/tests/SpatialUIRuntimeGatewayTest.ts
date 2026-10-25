import {
    SpatialUIRuntimeGateway
}
from "../SpatialUIRuntimeGateway";



export function runSpatialUIRuntimeGatewayTest():

boolean {


    const gateway =
        new SpatialUIRuntimeGateway();



    const result =
        gateway.start({

            surface: {

                id:
                    "spatial-command-center",


                name:
                    "MysticOS Spatial Surface",


                render: {

                    success:
                        true,

                    nodes:
                        []

                },


                active:
                    true

            },


            intelligenceState:
                "READY",


            timestamp:
                Date.now()

        });



    return (
        result.status === "ACTIVE"
    );

}
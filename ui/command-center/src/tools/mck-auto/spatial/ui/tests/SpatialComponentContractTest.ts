import { SpatialUIValidator } from "../validation/SpatialUIValidator";


export function runSpatialComponentContractTest():

boolean {


    const validator =
        new SpatialUIValidator();



    const result =
        validator.validate({

            id:
                "spatial-scene-001",


            name:
                "MysticOS Spatial Root",


            components: [

                {

                    id:
                        "root-core",

                    type:
                        "CONSTITUTION_NODE",

                    position: {

                        x:0,

                        y:0,

                        z:0

                    },

                    visible:
                        true,

                    metadata:{}

                }

            ],


            createdAt:
                Date.now()

        });



    return result.valid;

}
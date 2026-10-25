import { SpatialWorldBuilder } 
from "../SpatialWorldBuilder";


import { SpatialWorldValidator }
from "../SpatialWorldValidator";


export function runSpatialWorldTest():

boolean {


    const builder =
        new SpatialWorldBuilder();


    const validator =
        new SpatialWorldValidator();



    const world =
        builder.create(
            "mysticos-world",
            "MysticOS Spatial World"
        );


    return validator
        .validate(world)
        .valid;

}
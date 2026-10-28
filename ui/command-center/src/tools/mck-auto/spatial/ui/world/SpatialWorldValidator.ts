import type { SpatialWorld } from "./SpatialWorld";


export interface SpatialWorldValidationResult {

    valid:boolean;

    errors:string[];

}


export class SpatialWorldValidator {


    validate(
        world:
            SpatialWorld

    ):
        SpatialWorldValidationResult {


        const errors:string[] = [];


        if(!world.id){

            errors.push(
                "World id missing"
            );

        }


        if(!world.name){

            errors.push(
                "World name missing"
            );

        }


        return {

            valid:
                errors.length===0,

            errors

        };

    }

}
import type { SpatialSceneDefinition } from "../contract/SpatialSceneDefinition";


export interface SpatialUIValidationResult {

    valid:
        boolean;

    errors:
        string[];

}



export class SpatialUIValidator {


    validate(
        scene:
            SpatialSceneDefinition

    ):
        SpatialUIValidationResult {


        const errors:string[] = [];


        if (!scene.id) {

            errors.push(
                "Scene id missing"
            );

        }


        if (
            scene.components.length === 0
        ) {

            errors.push(
                "Scene has no components"
            );

        }


        return {

            valid:
                errors.length === 0,


            errors

        };

    }

}
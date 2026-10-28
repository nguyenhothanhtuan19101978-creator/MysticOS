import type {
    SpatialArchitectureRule
} from "./SpatialArchitectureRule";



export interface SpatialValidationResult {


    passed:
        boolean;


    rules:
        string[];

}



export class SpatialArchitectureValidator {


    validate(
        rules:
            SpatialArchitectureRule[]
    ):
        SpatialValidationResult {


        const results =
            rules.map(
                rule =>

                    rule.validate()

                        ? rule.id

                        : `FAILED:${rule.id}`

            );



        return {


            passed:
                results.every(
                    item =>
                        !item.startsWith(
                            "FAILED"
                        )
                ),



            rules:
                results

        };


    }

}
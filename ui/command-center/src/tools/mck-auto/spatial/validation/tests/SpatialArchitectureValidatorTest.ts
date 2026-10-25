import {
    SpatialArchitectureValidator
} from "../SpatialArchitectureValidator";



export class SpatialArchitectureValidatorTest {


    run(){


        const validator =
            new SpatialArchitectureValidator();



        const result =
            validator.validate([


                {

                    id:
                        "RULE-SPATIAL-001",


                    description:
                        "Contract exists",


                    validate(){

                        return true;

                    }

                },


                {

                    id:
                        "RULE-SPATIAL-002",


                    description:
                        "Boundary valid",


                    validate(){

                        return true;

                    }

                }


            ]);



        return {


            success:
                result.passed,


            rules:
                result.rules.length

        };


    }

}
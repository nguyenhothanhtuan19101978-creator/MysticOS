import {
    LayerViolation
}
from "../LayerValidator";


import {
    LayerViolationIdentity
}
from "./GovernanceResolver";



export class ViolationIdentityMapper {


    map(
        violation:LayerViolation
    ):
    LayerViolationIdentity {


        return {


            sourceLayer:
                violation.fromLayer,


            targetLayer:
                violation.toLayer,


            ruleId:
                this.createRuleId(
                    violation.fromLayer,
                    violation.toLayer
                )

        };

    }





    mapMany(
        violations:LayerViolation[]
    ):
    LayerViolationIdentity[] {


        return violations.map(
            violation =>
                this.map(
                    violation
                )
        );

    }







    private createRuleId(
        source:string,
        target:string
    ):
    string {


        return (

            "RULE_"
            +
            source
                .toUpperCase()
            +
            "_TO_"
            +
            target
                .toUpperCase()

        );

    }


}

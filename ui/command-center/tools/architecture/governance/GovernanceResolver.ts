import {
    APPROVED_VIOLATIONS,
    ApprovedViolation
}
from "./ApprovedViolations";


export interface LayerViolationIdentity {

    sourceLayer:string;

    targetLayer:string;

    ruleId:string;

}



export class GovernanceResolver {


    isApproved(
        violation:LayerViolationIdentity
    ):boolean {


        return APPROVED_VIOLATIONS.some(
            approved =>

                approved.ruleId === violation.ruleId
                &&
                approved.sourceLayer === violation.sourceLayer
                &&
                approved.targetLayer === violation.targetLayer

        );

    }




    resolve(
        violations:LayerViolationIdentity[]
    ) {

        return this.filter(
            violations
        );

    }


    filter(
        violations:LayerViolationIdentity[]
    ) {


        return violations.filter(
            violation =>
                !this.isApproved(
                    violation
                )
        );

    }



    countApproved(
        violations:LayerViolationIdentity[]
    ){

        return violations.length -
            this.filter(
                violations
            ).length;

    }

}

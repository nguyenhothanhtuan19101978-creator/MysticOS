export interface OptimizationDecision {

    status: string;

    requiresApproval: boolean;

}


export class OptimizationGovernance {


    review(): OptimizationDecision {


        return {

            status:
                "pending-governance-review",

            requiresApproval:
                true

        };

    }


}

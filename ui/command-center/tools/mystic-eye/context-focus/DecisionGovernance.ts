export interface DecisionApproval {

    status: string;

    approvalRequired: boolean;

}


export class DecisionGovernance {


    review(): DecisionApproval {


        return {

            status:
                "awaiting-governance",

            approvalRequired:
                true

        };

    }


}

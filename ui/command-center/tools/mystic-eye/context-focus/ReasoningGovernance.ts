export interface ReasoningApproval {

    status: string;

    approvalRequired: boolean;

}


export class ReasoningGovernance {


    review(): ReasoningApproval {


        return {

            status:
                "awaiting-governance",

            approvalRequired:
                true

        };

    }


}

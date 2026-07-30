export interface EvolutionApproval {

    status: string;

    approvalRequired: boolean;

}


export class EvolutionApprovalManager {


    request(): EvolutionApproval {


        return {

            status:
                "awaiting-governance",

            approvalRequired:
                true

        };

    }


}

export interface CognitiveApproval {

    status: string;

    approvalRequired: boolean;

}


export class CognitiveGovernance {


    review(): CognitiveApproval {


        return {

            status:
                "awaiting-governance",

            approvalRequired:
                true

        };

    }


}

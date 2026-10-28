export interface MetaLearningApproval {

    status: string;

    approvalRequired: boolean;

}


export class MetaLearningGovernance {


    review(): MetaLearningApproval {


        return {

            status:
                "awaiting-governance",

            approvalRequired:
                true

        };

    }


}

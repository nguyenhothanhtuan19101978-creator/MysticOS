export interface StrategicApproval {

    status: string;

    approvalRequired: boolean;

}


export class StrategicGovernance {


    review(): StrategicApproval {


        return {

            status:
                "awaiting-governance",

            approvalRequired:
                true

        };

    }


}

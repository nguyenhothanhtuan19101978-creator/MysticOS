/**
 * MysticOS Constitution Approval Workflow
 *
 * MXA-AUTO-002.B.9
 */


export class ConstitutionApprovalWorkflow {



    submit(
        proposal:any,
        impact:any
    ){


        return {


            proposalId:
                proposal.id,


            impactReviewed:
                !!impact,


            decision:
                "PENDING",


            authority:
                "FOUNDER_ONLY",


            timestamp:
                new Date()
                .toISOString()


        };


    }



    approve(
        approval:any
    ){


        return {


            ...approval,


            decision:
                "APPROVED",


            approvedBy:
                "FOUNDER"


        };


    }



    reject(
        approval:any
    ){


        return {


            ...approval,


            decision:
                "REJECTED",


            rejectedBy:
                "FOUNDER"


        };


    }



}

/**
 * MysticOS Constitution Approval Connector
 *
 * MXA-AUTO-002.B.7
 */


import {
    FounderDecisionQueue
}
from "../decision/FounderDecisionQueue";


export class ConstitutionApprovalConnector {


    submit(
        proposal:any
    ){


        const queue =
            new FounderDecisionQueue();



        return queue.add(
            {

                type:
                    "CONSTITUTION_PROPOSAL",


                proposal

            }
        );


    }


}

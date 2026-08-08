import {
    MCKGovernanceApprovalGate
} from "../MCKGovernanceApprovalGate";



export class MCKGovernanceApprovalGateTest {



    run(){


        const gate =
            new MCKGovernanceApprovalGate();



        const decision =
            gate.evaluate({


                mckId:
                    "MCK-AUTO-014",


                stepId:
                    "STEP-003",


                authority:
                    "FOUNDER",


                timestamp:
                    Date.now()


            });



        return {


            success:
                decision.approved,


            reason:
                decision.reason


        };


    }


}
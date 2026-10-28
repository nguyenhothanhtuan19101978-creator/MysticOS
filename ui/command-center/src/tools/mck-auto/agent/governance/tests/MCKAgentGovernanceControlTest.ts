import {

    MCKAgentGovernanceController

} from "../MCKAgentGovernanceController";



export class MCKAgentGovernanceControlTest {


    run(){


        const controller =
            new MCKAgentGovernanceController();



        const result =
            controller.evaluate({

                mckId:
                    "MCK-AUTO-017.5",


                agentAction:
                    "EXECUTE_NEXT_MCK_STEP",


                founderIntent:
                    "Continue autonomous development",


                constitutionAligned:
                    true,


                timestamp:
                    Date.now()

            });



        return {


            success:
                result.decision ===
                "APPROVED",


            evidence:
                result.governanceEvidenceId

        };

    }

}
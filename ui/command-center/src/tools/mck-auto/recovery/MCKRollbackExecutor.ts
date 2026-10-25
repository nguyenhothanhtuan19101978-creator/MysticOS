import type {
    MCKRecoveryDecision
} from "./MCKRecoveryContract";



export interface MCKRollbackResult {


    restored:
        boolean;


    action:
        string;


    timestamp:
        number;

}



export class MCKRollbackExecutor {



    execute(

        decision:
            MCKRecoveryDecision

    ):
        MCKRollbackResult {



        return {


            restored:
                decision.action ===
                "ROLLBACK",



            action:
                decision.action,



            timestamp:
                Date.now()


        };

    }


}
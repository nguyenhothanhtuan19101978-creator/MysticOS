/**
 * MysticOS Runtime Healing Governance Adapter v1.0
 *
 * Role:
 * - Convert healing proposal into governance context
 * - Bridge Runtime Intelligence and Governance Layer
 */


import type {
    GovernanceContext
} from "../governance/GovernanceContext";







export interface RuntimeHealingProposal {


    action:string;


    severity:
        | "LOW"
        | "MEDIUM"
        | "HIGH"
        | "CRITICAL";


    confidence:string;


    component:string;


    recoverable:boolean;


    source:string;


}








export class RuntimeHealingGovernanceAdapter {




    toContext(

        proposal:
            RuntimeHealingProposal

    ):
        GovernanceContext {


        return {


            action:
                proposal.action,


            severity:
                proposal.severity,


            confidence:
                proposal.confidence,


            component:
                proposal.component,


            recoverable:
                proposal.recoverable,


            source:
                proposal.source


        };

    }



}
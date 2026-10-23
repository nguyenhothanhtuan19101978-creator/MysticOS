/**
 * MysticOS Architecture Intelligence
 *
 * Evolution Approval Gate
 *
 * Controls evolution permission.
 *
 * MCK-019.C.6.6.8
 */



import type {
    EvolutionProposal
} from "./EvolutionProposal";



import type {
    SelfEvolutionPolicy
} from "./SelfEvolutionPolicy";







export class EvolutionApprovalGate {





    static evaluate(

        proposal:EvolutionProposal,

        policy:SelfEvolutionPolicy

    ):
    boolean {



        if(
            !policy.allowEvolution
        ){

            return false;

        }





        if(
            proposal.confidence <
            policy.minimumConfidence
        ){

            return false;

        }






        if(
            policy.requireApproval
            &&
            !proposal.approved
        ){

            return false;

        }






        return true;


    }



}
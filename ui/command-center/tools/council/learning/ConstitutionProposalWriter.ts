import type { LearningProposal } from "./CouncilLearningExtractor";
/**
 * MysticOS Constitution Proposal Writer
 *
 * MXA-AUTO-001.A.5.3.1
 *
 * Creates Constitution change proposals.
 *
 * Safety Mode:
 * DRAFT ONLY
 *
 * Founder approval required.
 */


export interface ConstitutionProposal {


    id:string;


    createdAt:string;


    sourceSession:string;


    changes:string[];


    status:
        "PENDING_FOUNDER_APPROVAL";


}



export class ConstitutionProposalWriter {



    write(
        learning:LearningProposal
    ):
    ConstitutionProposal {


        return {


            id:
                "CONST-PROPOSAL-" +
                Date.now(),


            createdAt:
                new Date()
                    .toISOString(),


            sourceSession:
                learning.sourceSession,


            changes:
                [
                    ...learning.lessons,
                    ...learning.recommendations
                ],


            status:
                "PENDING_FOUNDER_APPROVAL"


        };


    }


}

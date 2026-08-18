import type {
  RepairProposal
} from "../RepairProposal";


import type {
  RepairApprovalDecision
} from "./RepairApprovalDecision";



export class ApprovalGate {


  requestApproval(
    proposal: RepairProposal
  ): RepairApprovalDecision {


    return {

      proposalId:
        proposal.id,


      status:
        "PENDING",


      approvedBy:
        "FOUNDER",


      reason:
        "Awaiting Founder architecture decision"

    };

  }

}
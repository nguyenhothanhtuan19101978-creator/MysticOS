/**
 * MCK-EYE-003.6
 *
 * Approval Decision
 */


export type ApprovalStatus =

 "APPROVED"

 |

 "REJECTED"

 |

 "PENDING";



export interface RepairApprovalDecision {


 repairId:string;


 status:ApprovalStatus;



 reason:string;



 decidedAt:string;


}
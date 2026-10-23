export interface MysticOSWorldGovernanceDecisionContract {


    worldId:string;


    action:string;


    decision:
    "ALLOW"
    |
    "REVIEW"
    |
    "DENY";


    reason:string;


}

export interface MysticOSNPCArchitectDecision {

    decisionId:string;

    agentId:string;

    action:
        | "OBSERVE"
        | "INTERPRET"
        | "REASON"
        | "RECOMMEND"
        | "GOVERN"
        | "EXECUTE"
        | "VERIFY"
        | "LEARN";

    authorized:boolean;

    reason:string;

}

import type {
    MysticOSArchitectAdversarialChallenge
} from "./MysticOSArchitectAdversarialChallenge";

export interface MysticOSArchitectAdversarialResult {

    pairId:string;

    proposalId:string;

    architectAReviewId:string;

    architectBReviewId:string;

    challenges:MysticOSArchitectAdversarialChallenge[];

    outcome:
        "CONSENSUS"
        | "DISSENT"
        | "CONDITIONAL"
        | "DEADLOCK";

    reason:string;

    governanceRequired:boolean;

    sealed:boolean;

}

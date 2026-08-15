export interface MysticOSArchitectAdversarialChallenge {

    challengeId:string;

    sourceReviewId:string;

    targetArchitectId:string;

    challenge:string;

    challengedClaim:string;

    severity:
        "LOW"
        | "MEDIUM"
        | "HIGH"
        | "CRITICAL";

    evidenceIds:string[];

    requiresResponse:boolean;

    createdAt:number;

    sealed:boolean;

}

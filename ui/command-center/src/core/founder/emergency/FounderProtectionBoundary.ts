export type FounderProtectedDomain =
    | "LIFECYCLE"
    | "CONSTITUTION"
    | "MEMORY"
    | "EMERGENCY"
    | "EVOLUTION";


export interface FounderProtectionRequest {

    requester: string;

    domain: FounderProtectedDomain;

    action: string;

    timestamp: number;
}


export interface FounderProtectionDecision {

    allowed: boolean;

    reason: string;
}


export class FounderProtectionBoundary {


    private readonly founderOnlyDomains:
        FounderProtectedDomain[] = [
            "LIFECYCLE",
            "CONSTITUTION",
            "EMERGENCY",
            "EVOLUTION"
        ];


    evaluate(
        request: FounderProtectionRequest
    ): FounderProtectionDecision {


        if (
            this.founderOnlyDomains.includes(
                request.domain
            )
            &&
            request.requester !== "FOUNDER"
        ) {

            return {
                allowed: false,
                reason:
                    "Founder protected domain access denied"
            };
        }


        return {
            allowed: true,
            reason:
                "Protection boundary accepted"
        };
    }
}
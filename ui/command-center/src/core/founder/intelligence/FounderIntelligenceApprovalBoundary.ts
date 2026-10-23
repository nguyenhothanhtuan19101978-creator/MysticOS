import type { CommandPreview }
from "./FounderIntelligenceCommandPreview";


export interface ApprovalBoundaryResult {

    approved: boolean;

    reason: string;
}



export interface FounderApprovalSignal {

    founderId: string;

    approvedAt: number;

    confirmation: boolean;
}



export class FounderIntelligenceApprovalBoundary {



    static validate(
        preview: CommandPreview,
        approval: FounderApprovalSignal
    ): ApprovalBoundaryResult {


        if (!preview.sourceInsight) {

            return {

                approved: false,

                reason:
                    "Preview source missing"
            };
        }


        if (!approval.confirmation) {

            return {

                approved: false,

                reason:
                    "Founder confirmation required"
            };
        }


        return {

            approved: true,

            reason:
                "Founder approval confirmed"
        };
    }
}

import type { FounderInsight }
from "../awareness/FounderInsight";

import type { FounderCommand }
from "../authority/FounderCommand";


export interface BoundaryResult {

    allowed: boolean;

    reason: string;
}



export class FounderAwarenessCommandBoundary {



    static validate(
        insight: FounderInsight,
        command: FounderCommand
    ): BoundaryResult {



        if (!insight) {

            return {

                allowed: false,

                reason:
                    "Insight missing"
            };
        }



        if (!command) {

            return {

                allowed: false,

                reason:
                    "Founder command missing"
            };
        }



        if (!command.issuedBy) {

            return {

                allowed: false,

                reason:
                    "Command issuer missing"
            };
        }



        return {

            allowed: true,

            reason:
                "Awareness command boundary approved"
        };
    }
}

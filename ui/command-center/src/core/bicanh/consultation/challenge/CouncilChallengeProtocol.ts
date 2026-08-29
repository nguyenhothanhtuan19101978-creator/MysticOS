import type {
    CouncilChallengeRequest,
    CouncilChallengeResponse,
} from "./CouncilChallengeContract";

import {
    BicanhConsultationGateway,
} from "../BicanhConsultationGateway";


export class CouncilChallengeProtocol {

    private readonly gateway =
        new BicanhConsultationGateway();

    async challenge(
        request:
            CouncilChallengeRequest,
    ):
        Promise<CouncilChallengeResponse> {

        const consultation =
            await this.gateway.consult({

                requester:
                    request.memberId,

                question:
                    request.question,

                kind:
                    request.type === "VALIDATION"
                        ? "EVIDENCE"
                        : request.type,

            });

        return {

            challengeId:
                `challenge-${Date.now()}`,

            status:
                consultation.grounding.grounded
                    ? "ANSWERED"
                    : "OPEN",

            answer:
                consultation.answer,

            evidence:
                consultation.grounding.references
                    .map(
                        item =>
                            item.reference,
                    ),

            createdAt:
                new Date()
                    .toISOString(),

        };

    }

}


import {
    BicanhConsultationGateway,
} from "../BicanhConsultationGateway";

import type {
    CouncilBicanhConsultationInvocationRequest,
    CouncilBicanhConsultationInvocationResponse,
} from "./CouncilBicanhConsultationInvocationContract";


export class CouncilBicanhConsultationInvocation {

    private readonly gateway =
        new BicanhConsultationGateway();

    async invoke(
        request:
            CouncilBicanhConsultationInvocationRequest,
    ):
        Promise<CouncilBicanhConsultationInvocationResponse> {

        const consultation =
            await this.gateway.consult({

                requester:
                    request.requester,

                question:
                    request.question,

                kind:
                    request.kind,

            });

        return {

            invoked:
                true,

            requester:
                request.requester,

            consultation,

        };

    }

}


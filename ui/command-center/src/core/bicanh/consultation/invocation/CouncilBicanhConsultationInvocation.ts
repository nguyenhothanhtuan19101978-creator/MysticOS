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


    invoke(
        request:
            CouncilBicanhConsultationInvocationRequest,
    ):
        CouncilBicanhConsultationInvocationResponse {


        const consultation =
            this.gateway.consult({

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
import type {
    BicanhQuestionKind,
    BicanhConsultationResponse,
} from "../BicanhConsultationContract";

import type {
    SecurityContext
} from "../../../security/context/SecurityContextTypes";


export interface CouncilBicanhConsultationInvocationRequest {

    readonly requester:
        string;

    readonly question:
        string;

    readonly kind:
        BicanhQuestionKind;

    readonly securityContext:
        SecurityContext | null;

}


export interface CouncilBicanhConsultationInvocationResponse {

    readonly invoked:
        boolean;

    readonly requester:
        string;

    readonly consultation:
        BicanhConsultationResponse;

}
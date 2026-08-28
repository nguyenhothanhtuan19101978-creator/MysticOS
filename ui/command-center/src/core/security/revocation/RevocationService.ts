import type {
    SecurityContext
} from "../context/SecurityContextTypes";

import type {
    RevocationRequest,
    RevocationResult
} from "./RevocationTypes";


export class RevocationService {


    revoke(
        request: RevocationRequest
    ): RevocationResult {


        const timestamp =
            Date.now();


        const context =
            request.context;


        if(
            !context.contextId
        ){

            return {

                revoked:
                    false,

                target:
                    request.target,

                contextId:
                    "",

                reason:
                    "Revocation denied: security context has no context id",

                timestamp,

            };

        }


        switch(
            request.target
        ){

            case "CONTEXT":

                context.status =
                    "REVOKED";

                context.authentication.status =
                    "REVOKED";

                context.session.status =
                    "REVOKED";

                break;


            case "SESSION":

                context.session.status =
                    "REVOKED";

                context.authentication.status =
                    "REVOKED";

                context.status =
                    "REVOKED";

                break;


            case "IDENTITY":

                context.authentication.status =
                    "REVOKED";

                context.session.status =
                    "REVOKED";

                context.status =
                    "REVOKED";

                break;

        }


        context.authorization.capabilities =
            [];


        context.updatedAt =
            timestamp;


        return {

            revoked:
                true,

            target:
                request.target,

            contextId:
                context.contextId,

            reason:
                request.reason ||
                "Security context revoked",

            timestamp,

        };

    }

}


export const revocationService =
    new RevocationService();
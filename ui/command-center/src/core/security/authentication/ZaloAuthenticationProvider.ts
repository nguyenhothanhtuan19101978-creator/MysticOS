import type {
    AuthenticationProvider
} from "./AuthenticationProvider";

import type {
    AuthenticationRequest,
    AuthenticationResult
} from "./AuthenticationTypes";


export class ZaloAuthenticationProvider
    implements AuthenticationProvider {


    readonly id =
        "ZALO" as const;


    authenticate(
        request: AuthenticationRequest
    ): AuthenticationResult {


        if(!request.credential){

            return {

                authenticated:
                    false,

                provider:
                    this.id,

                identityId:
                    null,

                reason:
                    "Zalo credential is missing",

                authenticatedAt:
                    null,

            };

        }


        return {

            authenticated:
                false,

            provider:
                this.id,

            identityId:
                null,

            reason:
                "Zalo authentication provider boundary is ready",

            authenticatedAt:
                null,

        };

    }

}


export const zaloAuthenticationProvider =
    new ZaloAuthenticationProvider();

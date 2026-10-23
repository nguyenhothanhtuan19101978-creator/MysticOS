import type {
    AuthenticationProvider
} from "./AuthenticationProvider";

import type {
    AuthenticationRequest,
    AuthenticationResult,
    AuthenticationProviderId
} from "./AuthenticationTypes";


export class AuthenticationService {


    private providers:
        Map<AuthenticationProviderId, AuthenticationProvider> =
        new Map();


    register(
        provider: AuthenticationProvider
    ): void {

        this.providers.set(
            provider.id,
            provider
        );

    }


    getProvider(
        providerId: AuthenticationProviderId
    ):
        AuthenticationProvider | undefined {

        return this.providers.get(
            providerId
        );

    }


    authenticate(
        providerId: AuthenticationProviderId,
        request: AuthenticationRequest
    ): AuthenticationResult {


        const provider =
            this.providers.get(
                providerId
            );


        if(!provider){

            return {

                authenticated:
                    false,

                provider:
                    providerId,

                identityId:
                    null,

                reason:
                    "Authentication provider not registered",

                authenticatedAt:
                    null,

            };

        }


        return provider.authenticate(
            request
        );

    }

}


export const authenticationService =
    new AuthenticationService();

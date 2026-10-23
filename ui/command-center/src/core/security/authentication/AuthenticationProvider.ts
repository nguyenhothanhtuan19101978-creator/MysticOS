import type {
    AuthenticationRequest,
    AuthenticationResult,
    AuthenticationProviderId
} from "./AuthenticationTypes";

export interface AuthenticationProvider {

    readonly id: AuthenticationProviderId;

    authenticate(
        request: AuthenticationRequest
    ): AuthenticationResult;

}

import {
    founderIdentityBootstrap
} from "../identity/FounderIdentityBootstrap";

import {
    createSecurityContext
} from "./SecurityContext";

import {
    securityContextManager
} from "./SecurityContextManager";


export interface SecurityContextBootstrapResult {

    success: boolean;

    context: ReturnType<
        typeof createSecurityContext
    >;

    reason: string;

}


export function bootstrapFounderSecurityContext():
    SecurityContextBootstrapResult {


    const identity =
        founderIdentityBootstrap.bootstrap();


    const context =
        createSecurityContext(
            identity
        );


    context.evidence.verificationId =
        null;


    securityContextManager.setContext(
        context
    );


    return {

        success:
            true,

        context,

        reason:
            "Founder security context bootstrapped",

    };

}
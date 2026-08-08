export interface FounderRuntimeAuthorityContext {

    founderAuthorityActive:
        boolean;


    protectedMode:
        boolean;


    intentSource:
        "FOUNDER";


    timestamp:
        number;
}



export interface FounderRuntimeRequest {

    action:
        string;


    requiresProtectionCheck:
        boolean;
}



export class FounderRuntimeAuthorityGateway {


    authorize(
        request:
            FounderRuntimeRequest,

        context:
            FounderRuntimeAuthorityContext
    ) {


        return {

            allowed:
                context.founderAuthorityActive,

            protected:
                request.requiresProtectionCheck
                    ?
                    context.protectedMode
                    :
                    false,

            source:
                context.intentSource,

            timestamp:
                Date.now()
        };
    }
}
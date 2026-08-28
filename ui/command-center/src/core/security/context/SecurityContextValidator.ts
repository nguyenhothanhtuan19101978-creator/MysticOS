import type {
    SecurityContext
} from "./SecurityContextTypes";


export interface SecurityContextValidationResult {

    valid: boolean;

    reason: string;

}


export class SecurityContextValidator {


    validate(
        context: SecurityContext
    ): SecurityContextValidationResult {


        if(
            !context.contextId
        ){

            return {

                valid:
                    false,

                reason:
                    "Security context has no context id",

            };

        }


        if(
            !context.identity
        ){

            return {

                valid:
                    false,

                reason:
                    "Security context has no identity",

            };

        }


        if(
            context.authentication.status !==
            "AUTHENTICATED"
        ){

            return {

                valid:
                    false,

                reason:
                    "Security context is not authenticated",

            };

        }


        if(
            context.session.status !==
            "ACTIVE"
        ){

            return {

                valid:
                    false,

                reason:
                    "Security context has no active session",

            };

        }


        if(
            context.status !==
            "VALID"
        ){

            return {

                valid:
                    false,

                reason:
                    "Security context is not valid",

            };

        }


        return {

            valid:
                true,

            reason:
                "Security context validation passed",

        };

    }

}


export const securityContextValidator =
    new SecurityContextValidator();
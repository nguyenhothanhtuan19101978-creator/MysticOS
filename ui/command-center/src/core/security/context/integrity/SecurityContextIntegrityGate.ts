import type {
    SecurityContext
} from "../SecurityContextTypes";

import {
    securityContextValidator
} from "../SecurityContextValidator";

import type {
    SecurityContextIntegrityResult
} from "./SecurityContextIntegrityTypes";


export class SecurityContextIntegrityGate {


    check(
        context: SecurityContext | null
    ): SecurityContextIntegrityResult {


        if(!context){

            return {

                allowed:
                    false,

                reason:
                    "Security context is missing",

            };

        }


        if(
            context.status ===
            "REVOKED"
        ){

            return {

                allowed:
                    false,

                reason:
                    "Security context is revoked",

            };

        }


        if(
            context.status ===
            "EXPIRED"
        ){

            return {

                allowed:
                    false,

                reason:
                    "Security context is expired",

            };

        }


        const validation =
            securityContextValidator.validate(
                context
            );


        if(!validation.valid){

            return {

                allowed:
                    false,

                reason:
                    validation.reason,

            };

        }


        if(
            !context.identity
        ){

            return {

                allowed:
                    false,

                reason:
                    "Security context identity is missing",

            };

        }


        if(
            context.authentication.status !==
            "AUTHENTICATED"
        ){

            return {

                allowed:
                    false,

                reason:
                    "Security context is not authenticated",

            };

        }


        if(
            !context.authentication.provider
        ){

            return {

                allowed:
                    false,

                reason:
                    "Security context has no authentication provider",

            };

        }


        if(
            context.authentication.authenticatedAt ===
            null
        ){

            return {

                allowed:
                    false,

                reason:
                    "Security context has no authentication timestamp",

            };

        }


        if(
            context.session.status !==
            "ACTIVE"
        ){

            return {

                allowed:
                    false,

                reason:
                    "Security context session is not active",

            };

        }


        if(
            !context.session.sessionId
        ){

            return {

                allowed:
                    false,

                reason:
                    "Security context has no session id",

            };

        }


        if(
            context.session.createdAt ===
            null
        ){

            return {

                allowed:
                    false,

                reason:
                    "Security context session has no creation timestamp",

            };

        }


        if(
            context.session.lastActiveAt ===
            null
        ){

            return {

                allowed:
                    false,

                reason:
                    "Security context session has no activity timestamp",

            };

        }


        if(
            context.updatedAt <
            context.createdAt
        ){

            return {

                allowed:
                    false,

                reason:
                    "Security context timestamps are inconsistent",

            };

        }


        return {

            allowed:
                true,

            reason:
                "Security context integrity validation passed",

        };

    }

}


export const securityContextIntegrityGate =
    new SecurityContextIntegrityGate();

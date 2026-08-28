import type {
    AuthenticationResult
} from "../AuthenticationTypes";

import type {
    SecurityContext
} from "../../context/SecurityContextTypes";

import {
    sessionManager
} from "../../SessionManager";


export class AuthenticationSessionBinding {


    bind(
        context: SecurityContext,
        result: AuthenticationResult
    ): SecurityContext {


        const now =
            Date.now();


        if(
            !result.authenticated ||
            !result.identityId ||
            !result.authenticatedAt
        ){

            return {

                ...context,

                session: {

                    ...context.session,

                    status:
                        "INACTIVE",

                },

                updatedAt:
                    now,

            };

        }


        if(
            !context.identity ||
            context.identity.id !== result.identityId
        ){

            return {

                ...context,

                session: {

                    ...context.session,

                    status:
                        "INACTIVE",

                },

                updatedAt:
                    now,

            };

        }


        const session =
            sessionManager.createSession(
                result.identityId
            );


        return {

            ...context,

            session: {

                sessionId:
                    session.id,

                status:
                    "ACTIVE",

                createdAt:
                    session.createdAt,

                lastActiveAt:
                    session.lastActiveAt,

            },

            updatedAt:
                now,

        };

    }

}


export const authenticationSessionBinding =
    new AuthenticationSessionBinding();
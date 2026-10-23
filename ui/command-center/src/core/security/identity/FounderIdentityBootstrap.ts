import type {
    IdentityContext
} from "./IdentityTypes";

import {
    identityService
} from "../IdentityService";


export class FounderIdentityBootstrap {


    bootstrap(): IdentityContext {

        const founder =
            identityService.getIdentity();


        return {

            id:
                founder.id,

            type:
                "FOUNDER",

            name:
                founder.name,

            source:
                "system-founder-bootstrap",

            verified:
                true,

            createdAt:
                Date.now(),

        };

    }

}


export const founderIdentityBootstrap =
    new FounderIdentityBootstrap();
import {
    FounderAuthenticationGateway,
} from "./FounderAuthenticationGateway";

import {
    defaultDenyFounderAuthenticationSource,
} from "./DefaultDenyFounderAuthenticationSource";

import type {
    FounderAuthenticationSource,
} from "./FounderAuthenticationSource";

import {
    bootstrapFounderSecurityContext,
} from "../context/SecurityContextBootstrap";

import {
    securityContextManager,
} from "../context/SecurityContextManager";

export class FounderAuthenticationRuntime {
    private readonly source: FounderAuthenticationSource;

    constructor(
        source: FounderAuthenticationSource =
            defaultDenyFounderAuthenticationSource,
    ) {
        this.source = source;
    }

    async activate(): Promise<{ success: boolean; reason: string }> {
        const context = bootstrapFounderSecurityContext().context;
        const gateway = new FounderAuthenticationGateway(this.source);
        const result = await gateway.authenticate(context);

        securityContextManager.setContext(result.context);

        return {
            success: result.success,
            reason: result.reason,
        };
    }
}

export const founderAuthenticationRuntime =
    new FounderAuthenticationRuntime();
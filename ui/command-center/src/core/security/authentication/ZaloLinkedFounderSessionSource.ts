import type {
    FounderAuthenticationAssertion,
    FounderAuthenticationSource,
} from "./FounderAuthenticationSource";

interface FounderSessionResponse {
    authenticated?: unknown;
    founderId?: unknown;
    authenticatedAt?: unknown;
    lastActiveAt?: unknown;
}

interface ZaloSessionResponse {
    authenticated?: unknown;
    founderLinked?: unknown;
}

/**
 * Adapts the HttpOnly Founder session issued by the trusted Zalo/Founder
 * server exchange into the existing FounderAuthenticationGateway contract.
 *
 * The browser never reads or supplies the bearer cookie or an identity ID.
 * The same-origin session endpoint resolves the cookie on the server, where
 * credential and authoritative Founder-registry checks are repeated.
 */
export class ZaloLinkedFounderSessionSource
    implements FounderAuthenticationSource
{
    private readonly fetcher: typeof fetch;

    constructor(fetcher: typeof fetch = fetch) {
        this.fetcher = fetcher;
    }

    async authenticate(): Promise<FounderAuthenticationAssertion | null> {
        let founderResponse: Response;
        let zaloResponse: Response;
        try {
            [founderResponse, zaloResponse] = await Promise.all([
                this.fetcher("/__mysticos/founder-auth/session", {
                    method: "POST",
                    credentials: "same-origin",
                    cache: "no-store",
                    redirect: "error",
                    headers: { Accept: "application/json" },
                }),
                this.fetcher("/__mysticos/zalo/session", {
                    method: "GET",
                    credentials: "same-origin",
                    cache: "no-store",
                    redirect: "error",
                    headers: { Accept: "application/json" },
                }),
            ]);
        } catch {
            return null;
        }

        if (!founderResponse.ok || !zaloResponse.ok) return null;

        let session: FounderSessionResponse;
        let zaloSession: ZaloSessionResponse;
        try {
            [session, zaloSession] = await Promise.all([
                founderResponse.json() as Promise<FounderSessionResponse>,
                zaloResponse.json() as Promise<ZaloSessionResponse>,
            ]);
        } catch {
            return null;
        }

        // Founder access is valid only while the linked Zalo browser session
        // remains live. This also detects Zalo logout/expiry on revalidation.
        if (
            zaloSession.authenticated !== true ||
            zaloSession.founderLinked !== true ||
            session.authenticated !== true ||
            typeof session.founderId !== "string" ||
            session.founderId.length === 0 ||
            session.founderId.length > 128 ||
            session.founderId.trim() !== session.founderId ||
            !Number.isSafeInteger(session.authenticatedAt) ||
            (session.authenticatedAt as number) <= 0 ||
            !Number.isSafeInteger(session.lastActiveAt) ||
            (session.lastActiveAt as number) <= 0
        ) {
            return null;
        }

        return {
            authenticated: true,
            provider: "ZALO",
            identityId: session.founderId,
            reason: "Server-validated linked Zalo Founder session",
            authenticatedAt: session.authenticatedAt as number,
        };
    }
}

import { describe, expect, it } from "vitest";
import { ZaloLinkedFounderSessionSource } from "./ZaloLinkedFounderSessionSource";

function jsonResponse(body: unknown, status = 200): Response {
    return new Response(JSON.stringify(body), {
        status,
        headers: { "Content-Type": "application/json" },
    });
}

describe("ZaloLinkedFounderSessionSource", () => {
    it("adapts only the server-validated same-origin Founder session", async () => {
        let requestUrl: RequestInfo | URL | undefined;
        let requestInit: RequestInit | undefined;
        const fetcher: typeof fetch = async (input, init) => {
            requestUrl = input;
            requestInit = init;
            return jsonResponse({
                authenticated: true,
                founderId: "FOUNDER-001",
                authenticatedAt: 1_800_000_000_000,
                lastActiveAt: 1_800_000_000_100,
            });
        };

        const result = await new ZaloLinkedFounderSessionSource(fetcher).authenticate();

        expect(requestUrl).toBe("/__mysticos/founder-auth/session");
        expect(requestInit).toMatchObject({
            method: "POST",
            credentials: "same-origin",
            cache: "no-store",
            redirect: "error",
        });
        expect(requestInit?.body).toBeUndefined();
        expect(result).toEqual({
            authenticated: true,
            provider: "ZALO",
            identityId: "FOUNDER-001",
            reason: "Server-validated linked Zalo Founder session",
            authenticatedAt: 1_800_000_000_000,
        });
    });

    it("rejects missing or expired server sessions", async () => {
        const fetcher: typeof fetch = async () =>
            jsonResponse({ authenticated: false }, 401);

        await expect(
            new ZaloLinkedFounderSessionSource(fetcher).authenticate(),
        ).resolves.toBeNull();
    });

    it("rejects malformed or incomplete identity assertions", async () => {
        const invalidSessions = [
            { authenticated: true, founderId: " ", authenticatedAt: 10, lastActiveAt: 10 },
            { authenticated: true, founderId: "FOUNDER-001", authenticatedAt: 0, lastActiveAt: 10 },
            { authenticated: true, founderId: "FOUNDER-001", authenticatedAt: 10, lastActiveAt: Number.NaN },
            { authenticated: false, founderId: "FOUNDER-001", authenticatedAt: 10, lastActiveAt: 10 },
        ];

        for (const session of invalidSessions) {
            const fetcher: typeof fetch = async () => jsonResponse(session);
            await expect(
                new ZaloLinkedFounderSessionSource(fetcher).authenticate(),
            ).resolves.toBeNull();
        }
    });

    it("fails closed when the session endpoint cannot be reached", async () => {
        const fetcher: typeof fetch = async () => {
            throw new Error("network unavailable");
        };

        await expect(
            new ZaloLinkedFounderSessionSource(fetcher).authenticate(),
        ).resolves.toBeNull();
    });
});

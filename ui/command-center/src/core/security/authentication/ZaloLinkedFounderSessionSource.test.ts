import { describe, expect, it } from "vitest";
import { ZaloLinkedFounderSessionSource } from "./ZaloLinkedFounderSessionSource";

function jsonResponse(body: unknown, status = 200): Response {
    return new Response(JSON.stringify(body), {
        status,
        headers: { "Content-Type": "application/json" },
    });
}

const founderSession = {
    authenticated: true,
    founderId: "FOUNDER-001",
    authenticatedAt: 1_800_000_000_000,
    lastActiveAt: 1_800_000_000_100,
};
const zaloSession = { authenticated: true, founderLinked: true };

describe("ZaloLinkedFounderSessionSource", () => {
    it("requires both the server-validated Founder session and its live linked Zalo session", async () => {
        const requests: Array<{ url: string; init?: RequestInit }> = [];
        const fetcher: typeof fetch = async (input, init) => {
            const url = String(input);
            requests.push({ url, init });
            return url === "/__mysticos/founder-auth/session"
                ? jsonResponse(founderSession)
                : jsonResponse(zaloSession);
        };

        const result = await new ZaloLinkedFounderSessionSource(fetcher).authenticate();

        expect(requests.map(request => request.url).sort()).toEqual([
            "/__mysticos/founder-auth/session",
            "/__mysticos/zalo/session",
        ]);
        for (const request of requests) {
            expect(request.init).toMatchObject({
                credentials: "same-origin",
                cache: "no-store",
                redirect: "error",
            });
        }
        expect(requests.find(request => request.url.endsWith("/founder-auth/session"))?.init)
            .toMatchObject({ method: "POST" });
        expect(requests.find(request => request.url.endsWith("/zalo/session"))?.init)
            .toMatchObject({ method: "GET" });
        expect(result).toEqual({
            authenticated: true,
            provider: "ZALO",
            identityId: "FOUNDER-001",
            reason: "Server-validated linked Zalo Founder session",
            authenticatedAt: 1_800_000_000_000,
        });
    });

    it("rejects a valid Founder cookie when the Zalo session is logged out, expired, or no longer linked", async () => {
        for (const zalo of [
            { authenticated: false, founderLinked: false },
            { authenticated: true, founderLinked: false },
            { authenticated: false, founderLinked: true },
        ]) {
            const fetcher: typeof fetch = async input =>
                String(input).endsWith("/founder-auth/session")
                    ? jsonResponse(founderSession)
                    : jsonResponse(zalo);
            await expect(
                new ZaloLinkedFounderSessionSource(fetcher).authenticate(),
            ).resolves.toBeNull();
        }
    });

    it("rejects missing or expired Founder sessions", async () => {
        const fetcher: typeof fetch = async input =>
            String(input).endsWith("/founder-auth/session")
                ? jsonResponse({ authenticated: false }, 401)
                : jsonResponse(zaloSession);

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
            const fetcher: typeof fetch = async input =>
                String(input).endsWith("/founder-auth/session")
                    ? jsonResponse(session)
                    : jsonResponse(zaloSession);
            await expect(
                new ZaloLinkedFounderSessionSource(fetcher).authenticate(),
            ).resolves.toBeNull();
        }
    });

    it("fails closed when either session endpoint cannot be reached", async () => {
        const founderFailure: typeof fetch = async input =>
            String(input).endsWith("/founder-auth/session")
                ? Promise.reject(new Error("Founder endpoint unavailable"))
                : jsonResponse(zaloSession);
        const zaloFailure: typeof fetch = async input =>
            String(input).endsWith("/founder-auth/session")
                ? jsonResponse(founderSession)
                : Promise.reject(new Error("Zalo endpoint unavailable"));

        await expect(
            new ZaloLinkedFounderSessionSource(founderFailure).authenticate(),
        ).resolves.toBeNull();
        await expect(
            new ZaloLinkedFounderSessionSource(zaloFailure).authenticate(),
        ).resolves.toBeNull();
    });
});

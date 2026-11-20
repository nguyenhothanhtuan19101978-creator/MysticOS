import { describe, expect, it, vi } from "vitest";
import { ZaloOAuthService } from "./ZaloOAuthService.js";

describe("ZaloOAuthService", () => {
  it("exchanges the code server-side and returns only the public profile", async () => {
    const fetchImpl = vi.fn()
      .mockResolvedValueOnce(new Response(JSON.stringify({ access_token: "server-only-access-token" }), { status: 200, headers: { "Content-Type": "application/json" } }))
      .mockResolvedValueOnce(new Response(JSON.stringify({
        id: "zalo-user-1",
        name: "Mystic User",
        picture: { data: { url: "https://example.com/avatar.png" } },
      }), { status: 200, headers: { "Content-Type": "application/json" } }));
    const service = new ZaloOAuthService({
      appId: "123456",
      appSecretKey: "0123456789abcdef",
      redirectUri: "https://mysticos.example.com/__mysticos/zalo/callback",
      fetchImpl,
    });

    const profile = await service.exchangeAuthorizationCode("auth-code", "A".repeat(43));
    expect(profile).toEqual({
      id: "zalo-user-1",
      name: "Mystic User",
      pictureUrl: "https://example.com/avatar.png",
      isSensitive: null,
    });
    expect(fetchImpl).toHaveBeenCalledTimes(2);
    const tokenRequest = fetchImpl.mock.calls[0];
    expect(tokenRequest[0]).toBe("https://oauth.zaloapp.com/v4/access_token");
    expect((tokenRequest[1] as RequestInit).headers).toMatchObject({ secret_key: "0123456789abcdef" });
    expect(tokenRequest[1]).toMatchObject({ redirect: "error", cache: "no-store" });
    const profileRequest = fetchImpl.mock.calls[1];
    expect(String(profileRequest[0])).toContain("fields=id%2Cname%2Cpicture");
    expect((profileRequest[1] as RequestInit).headers).toMatchObject({ access_token: "server-only-access-token" });
    expect(profileRequest[1]).toMatchObject({ redirect: "error", cache: "no-store" });
    expect(JSON.stringify(profile)).not.toContain("server-only-access-token");
  });

  it("rejects oversized and non-JSON provider responses before parsing them", async () => {
    const oversized = vi.fn().mockResolvedValueOnce(new Response(
      "x".repeat(17 * 1024),
      { status: 200, headers: { "Content-Type": "application/json" } },
    ));
    const oversizedService = new ZaloOAuthService({
      appId: "123456",
      appSecretKey: "0123456789abcdef",
      redirectUri: "https://mysticos.example.com/__mysticos/zalo/callback",
      fetchImpl: oversized,
    });
    await expect(oversizedService.exchangeAuthorizationCode("auth-code", "A".repeat(43)))
      .rejects.toThrow(/size/);
    expect(oversized).toHaveBeenCalledTimes(1);

    const wrongContentType = vi.fn().mockResolvedValueOnce(new Response(
      JSON.stringify({ access_token: "server-only-access-token" }),
      { status: 200, headers: { "Content-Type": "text/html" } },
    ));
    const wrongContentTypeService = new ZaloOAuthService({
      appId: "123456",
      appSecretKey: "0123456789abcdef",
      redirectUri: "https://mysticos.example.com/__mysticos/zalo/callback",
      fetchImpl: wrongContentType,
    });
    await expect(wrongContentTypeService.exchangeAuthorizationCode("auth-code", "A".repeat(43)))
      .rejects.toThrow(/content type/);
    expect(wrongContentType).toHaveBeenCalledTimes(1);
  });

  it("rejects oversized Zalo identifiers in profile responses", async () => {
    const fetchImpl = vi.fn()
      .mockResolvedValueOnce(new Response(JSON.stringify({ access_token: "server-only-access-token" }), {
        status: 200, headers: { "Content-Type": "application/json" },
      }))
      .mockResolvedValueOnce(new Response(JSON.stringify({
        id: "z".repeat(129),
        name: "Mystic User",
      }), { status: 200, headers: { "Content-Type": "application/json" } }));
    const service = new ZaloOAuthService({
      appId: "123456",
      appSecretKey: "0123456789abcdef",
      redirectUri: "https://mysticos.example.com/__mysticos/zalo/callback",
      fetchImpl,
    });
    await expect(service.exchangeAuthorizationCode("auth-code", "A".repeat(43)))
      .rejects.toThrow(/identifier/);
  });

  it("does not follow provider redirects for requests carrying OAuth secrets or access tokens", async () => {
    const fetchImpl = vi.fn()
      .mockResolvedValueOnce(new Response(null, {
        status: 302,
        headers: { Location: "https://attacker.example/collect" },
      }));
    const service = new ZaloOAuthService({
      appId: "123456",
      appSecretKey: "0123456789abcdef",
      redirectUri: "https://mysticos.example.com/__mysticos/zalo/callback",
      fetchImpl,
    });
    await expect(service.exchangeAuthorizationCode("auth-code", "A".repeat(43))).rejects.toThrow();
    expect(fetchImpl).toHaveBeenCalledTimes(1);
    expect(fetchImpl.mock.calls[0][1]).toMatchObject({ redirect: "error" });
  });

  it("rejects malformed token responses without calling the profile API", async () => {
    const fetchImpl = vi.fn().mockResolvedValueOnce(new Response(JSON.stringify({ error: 2 }), { status: 200, headers: { "Content-Type": "application/json" } }));
    const service = new ZaloOAuthService({
      appId: "123456",
      appSecretKey: "0123456789abcdef",
      redirectUri: "https://mysticos.example.com/__mysticos/zalo/callback",
      fetchImpl,
    });
    await expect(service.exchangeAuthorizationCode("auth-code", "A".repeat(43))).rejects.toThrow();
    expect(fetchImpl).toHaveBeenCalledTimes(1);
  });
});

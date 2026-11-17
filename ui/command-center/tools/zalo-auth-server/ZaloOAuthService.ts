export interface ZaloUserProfile {
  readonly id: string;
  readonly name: string;
  readonly pictureUrl: string | null;
  readonly isSensitive: boolean | null;
}

interface ZaloOAuthServiceOptions {
  readonly appId: string;
  readonly appSecretKey: string;
  readonly redirectUri: string;
  readonly fetchImpl?: typeof fetch;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

async function readJson(response: Response): Promise<unknown> {
  try {
    return await response.json() as unknown;
  } catch {
    throw new Error("Zalo returned an invalid response");
  }
}

/**
 * Server-only Zalo Social API V4 client.
 * Provider tokens are deliberately discarded after profile retrieval; they are
 * never returned to the browser, logged, or persisted by this login-only slice.
 */
export class ZaloOAuthService {
  private readonly appId: string;
  private readonly appSecretKey: string;
  private readonly redirectUri: string;
  private readonly fetchImpl: typeof fetch;

  constructor(options: ZaloOAuthServiceOptions) {
    this.appId = options.appId;
    this.appSecretKey = options.appSecretKey;
    this.redirectUri = options.redirectUri;
    this.fetchImpl = options.fetchImpl ?? fetch;
  }

  buildAuthorizationUrl(state: string, codeChallenge: string): string {
    const url = new URL("https://oauth.zaloapp.com/v4/permission");
    url.searchParams.set("app_id", this.appId);
    url.searchParams.set("redirect_uri", this.redirectUri);
    url.searchParams.set("code_challenge", codeChallenge);
    url.searchParams.set("state", state);
    return url.toString();
  }

  async exchangeAuthorizationCode(
    code: string,
    codeVerifier: string,
  ): Promise<ZaloUserProfile> {
    if (!code || code.length > 4096 || !/^[A-Za-z0-9]{43}$/.test(codeVerifier)) {
      throw new Error("Invalid Zalo authorization response");
    }

    const body = new URLSearchParams({
      code,
      app_id: this.appId,
      grant_type: "authorization_code",
      code_verifier: codeVerifier,
    });

    const tokenResponse = await this.fetchImpl(
      "https://oauth.zaloapp.com/v4/access_token",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          secret_key: this.appSecretKey,
        },
        body,
        signal: AbortSignal.timeout(10_000),
        cache: "no-store",
      },
    );

    if (!tokenResponse.ok) {
      throw new Error("Zalo authorization-code exchange failed");
    }

    const tokenPayload = await readJson(tokenResponse);
    if (!isRecord(tokenPayload) ||
        typeof tokenPayload.access_token !== "string" ||
        tokenPayload.access_token.length < 16 ||
        tokenPayload.access_token.length > 8192) {
      throw new Error("Zalo did not return a valid user access token");
    }

    const profileUrl = new URL("https://graph.zalo.me/v2.0/me");
    profileUrl.searchParams.set("fields", "id,name,picture");
    const profileResponse = await this.fetchImpl(profileUrl, {
      method: "GET",
      headers: { access_token: tokenPayload.access_token },
      signal: AbortSignal.timeout(10_000),
      cache: "no-store",
    });

    if (!profileResponse.ok) {
      throw new Error("Zalo profile request failed");
    }

    const profilePayload = await readJson(profileResponse);
    if (!isRecord(profilePayload) ||
        (typeof profilePayload.id !== "string" &&
          typeof profilePayload.id !== "number") ||
        typeof profilePayload.name !== "string") {
      throw new Error("Zalo returned an incomplete user profile");
    }

    const picture = isRecord(profilePayload.picture) &&
      isRecord(profilePayload.picture.data) &&
      typeof profilePayload.picture.data.url === "string"
      ? profilePayload.picture.data.url
      : null;

    return Object.freeze({
      id: String(profilePayload.id),
      name: profilePayload.name.slice(0, 256),
      pictureUrl: picture,
      isSensitive: typeof profilePayload.is_sensitive === "boolean"
        ? profilePayload.is_sensitive
        : null,
    });
  }
}

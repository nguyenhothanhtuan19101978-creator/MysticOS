# MysticOS Zalo Social Login (OAuth V4)

This integration is for a **personal Zalo account** through Zalo Social API. It is not Zalo Official Account (OA), ZNS, or Mini App authentication.

## What is implemented

- Server-side Zalo OAuth V4 authorization-code exchange with PKCE.
- Cryptographically random, one-time `state` bound to an HttpOnly browser cookie.
- Exact callback URL and Origin allowlists; reverse-proxy peer allowlisting.
- Server-side call to `GET https://graph.zalo.me/v2.0/me?fields=id,name,picture`.
- Opaque HttpOnly/Secure/SameSite=Lax session cookie; only public profile fields reach React.
- Logout revokes the in-process session.
- Optional Vite development/preview proxy and bootstrap-managed local Node process.
- A small Zalo login/profile control in the MysticOS shell.

The App Secret Key and Zalo access token are never exposed to browser code. The current slice intentionally discards provider tokens after profile retrieval because it implements sign-in/profile only, not long-lived Zalo API access.

## Zalo Developer Portal

1. Open the MysticOS app in Zalo Developers.
2. Configure the **Login / Social API callback URL** to the exact public HTTPS URL:
   `https://YOUR_PUBLIC_HOST/__mysticos/zalo/callback`
3. Ensure this is the Social API login callback setting, not an OA callback or OA permission page.
4. Do not add a fake domain or use localhost as the registered callback. Zalo must be able to redirect to the public HTTPS URL.

The callback configured in the portal must exactly match `MYSTICOS_ZALO_REDIRECT_URI`.

## Environment variables

Set these in the local process environment or the deployment secret manager. Do not commit a real `.env` file or paste the App Secret Key into chat.

```dotenv
MYSTICOS_ZALO_APP_ID=YOUR_NUMERIC_APP_ID
MYSTICOS_ZALO_APP_SECRET_KEY=YOUR_APP_SECRET_KEY
MYSTICOS_ZALO_REDIRECT_URI=https://YOUR_PUBLIC_HOST/__mysticos/zalo/callback
MYSTICOS_ZALO_AUTH_ALLOWED_ORIGINS=https://YOUR_PUBLIC_HOST
MYSTICOS_ZALO_AUTH_TRUSTED_PROXY_ADDRESSES=127.0.0.1
MYSTICOS_ZALO_AUTH_PORT=5179
```

- `MYSTICOS_ZALO_AUTH_ALLOWED_ORIGINS` is a comma-separated list of exact origins. Include the callback/frontend origin. HTTP is accepted only for loopback development origins.
- `MYSTICOS_ZALO_AUTH_TRUSTED_PROXY_ADDRESSES` is a comma-separated list of literal IP addresses of the reverse proxy as observed by the Node socket. Include the local loopback address used by the proxy. Hostnames and CIDRs are rejected.
- The service binds only to `127.0.0.1`; do not expose port 5179 directly to the Internet.

## Local development

When all required Zalo variables are present, the existing `npm run dev` bootstrap starts the Zalo auth server on loopback port 5179 and enables a Vite proxy for `/__mysticos/zalo/*`. When none are present, the service is skipped. Partial configuration fails closed.

The Zalo callback remains HTTPS and must be reachable by Zalo. A localhost frontend is not a substitute for a public callback URL.

Useful commands from `ui/command-center`:

```powershell
npm run mysticos:bootstrap:check
npm run test:zalo-auth
npm run build
```

## Production reverse proxy

Vite's development/preview proxy is **not** the production deployment adapter. Run the built MysticOS frontend behind the existing HTTPS application reverse proxy, run the Zalo Node service as a separately supervised process, and forward the exact Zalo path prefix to loopback port 5179. Example Nginx location:

```nginx
location ^~ /__mysticos/zalo/ {
    proxy_pass http://127.0.0.1:5179;
    proxy_http_version 1.1;
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-Proto $scheme;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header Origin $http_origin;
    proxy_set_header Cookie $http_cookie;
}
```

The service authorizes requests using the actual TCP socket peer address and the browser Origin header; it does not trust `X-Forwarded-For` or `X-Forwarded-Proto`. Keep the reverse proxy on the same host and connect to 127.0.0.1, or configure the exact observed peer IP. Preserve Set-Cookie headers and do not cache OAuth or session responses.

Start the service under the deployment's process supervisor with the environment above, for example:

```powershell
npm run zalo:auth-server
```

The public reverse proxy must forward these routes without stripping the prefix:

- `GET /__mysticos/zalo/login`
- `GET /__mysticos/zalo/callback`
- `GET /__mysticos/zalo/session`
- `POST /__mysticos/zalo/logout`

## Security and deployment limitations

- Session and pending OAuth state are currently held in process memory. Restarting the service invalidates sessions and pending login attempts.
- This implementation is single-process only. Do not run multiple replicas or load-balanced workers without a shared, atomic session/state store and consistent revocation.
- Rate limiting, operational metrics, alerting, and a persistent session backend are not included in this first slice. Add them before exposing a high-traffic production deployment.
- The service intentionally does not persist or refresh Zalo access/refresh tokens. Features that call other Zalo APIs need a separately reviewed encrypted token store and refresh-token rotation.
- HTTPS termination, public DNS, firewall policy, process supervision, and the production reverse-proxy route must be configured and verified by the operator. Repository changes alone do not make a public callback reachable.

# MysticOS Production API Route Inventory

**Status: inventory-only; no production routes approved**

**Scope:** source-backed route discovery for the future Caddy edge on Windows Machine 2. This document is not a Caddy configuration, route allowlist, deployment decision, or approval to expose any endpoint.

**Evidence basis:** tracked source at the current `main` revision when this inventory was authored. The paths below identify implementation owners. Local ignored configuration, credentials, service runtime values, process state, and listeners were not inspected.

## 1. Edge policy while approval is pending

- Serve only the reviewed static production SPA artifact after its release path, integrity, and read-only ACL are established.
- **Deny every API route at the production edge until an individual route receives a separate review and approval.** This includes all `/__mysticos/*` paths.
- Deny all `/_ops/*` health and readiness paths from browser/public ingress. Health probes remain loopback-only operator checks.
- Deny unknown paths, methods, encoded aliases, and catch-all proxying. Do not create a broad `/__mysticos/*` reverse proxy.
- Never expose Node listener ports. Node services remain loopback-only; the edge must preserve exact paths, query semantics where required, Origin, Cookie, and Set-Cookie behavior without rewriting.
- Caddy must not read Founder credentials, signing keys, Zalo App secrets, Reality Proof secrets, or Excel service tokens. Where a backend requires a service bearer token, its trusted proxy must inject it server-side from protected provisioning; the browser must never receive it.
- No canonical hostname, ingress topology, production Caddy binary pin/checksum, TLS certificate method, or edge rate-limit values are selected by this inventory.

## 2. Browser-facing route candidates — not approved

| Route | Methods | Owner | Authentication / controls in source | Body bound | Cache / data | Edge disposition |
|---|---|---|---|---|---|---|
| `/__mysticos/founder-auth/login` | POST | Founder Auth | Exact allowlisted Origin, same-origin Fetch Metadata when present, trusted direct proxy peer, Founder credential authenticator, session cookie, service-side authentication rate limiter | 2 KiB JSON | no-store; persistent session store configured by service | DENY until Founder provisioning, route review, cookie/origin topology, rate policy and approval |
| `/__mysticos/founder-auth/session` | POST | Founder Auth | Exact Origin, trusted proxy peer, session cookie; request body forbidden | No body | no-store; session store | DENY until separately approved |
| `/__mysticos/founder-auth/logout` | POST | Founder Auth | Exact Origin, trusted proxy peer, session cookie revocation; request body forbidden | No body | no-store; session store | DENY until separately approved |
| `/__mysticos/zalo/login` | GET | Zalo Auth | Same-origin login checks, OAuth state/PKCE, application-level request throttling; redirects to provider | No body | no-store; OAuth state store | DENY; optional service and genuine provider setup not approved |
| `/__mysticos/zalo/callback` | GET | Zalo Auth | OAuth code/state validation, single-use state, provider token exchange | OAuth query parameters | no-store; persistent Zalo store | DENY; callback hostname/URI and provider registration unresolved |
| `/__mysticos/zalo/session` | GET | Zalo Auth | Zalo session cookie; optional linked Founder session validation | No body | no-store; persistent Zalo store | DENY; optional service |
| `/__mysticos/zalo/logout` | POST | Zalo Auth | Exact Origin, session cookie revocation; linked Founder revocation attempted where configured | No body | no-store; persistent Zalo store | DENY; optional service |
| `/__mysticos/zalo/founder-step-up` | POST | Zalo Auth | Exact Origin and same-origin Fetch Metadata, Zalo session cookie, Founder re-authentication and step-up proof | 2 KiB JSON | no-store; persistent Zalo and Founder identity stores | DENY pending separate identity-link and authority review |
| `/__mysticos/zalo/founder-login` | POST | Zalo Auth | Exact Origin and same-origin Fetch Metadata, live Zalo session, linked Founder identity and server-side step-up exchange; request body forbidden | No body | no-store; persistent session stores | DENY pending separate identity-link and authority review |
| `/__mysticos/council/reality-proof-verification` | POST | Council Bridge | Exact allowlisted Origin, same-origin Fetch Metadata when present, empty JSON object only, concurrency ceiling 2; trust material remains server-side | 8 KiB JSON maximum | no-store; verification result | DENY pending independent signing/trust/baseline review and production consumer integration |
| `/__mysticos/excel-encryption/inspect` | POST | Excel Encryption | Trusted proxy socket peer and server-injected bearer token | 44 MiB JSON; workbook up to 32 MiB | no-store; in-memory processing | DENY pending production secret delivery, route, rate and resource-limit review |
| `/__mysticos/excel-encryption/encrypt` | POST | Excel Encryption | Trusted proxy socket peer and server-injected bearer token | 44 MiB JSON; workbook up to 32 MiB | no-store; in-memory processing | DENY pending production secret delivery, route, rate and resource-limit review |
| `/__mysticos/excel-encryption/decrypt` | POST | Excel Encryption | Trusted proxy socket peer and server-injected bearer token | 44 MiB JSON; workbook up to 32 MiB | no-store; in-memory processing | DENY pending production secret delivery, route, rate and resource-limit review |
| `/__mysticos/excel-csdl/lookup` | POST | Excel CSDL | Trusted proxy socket peer and server-injected bearer token | 4 KiB JSON | no-store; configured workbook read | DENY pending workbook data classification, secret delivery and route review |

**Notes**

- Founder browser routes are defined in `tools/founder-auth-server/FounderAuthenticationHttpHandler.ts`. The server-to-server routes below are deliberately excluded from browser candidates.
- Zalo browser routes are defined by `tools/zalo-auth-server/ZaloAuthenticationHostPolicy.ts` and `tools/zalo-auth-server/ZaloAuthenticationHttpHandler.ts`. Login/callback/session/logout and linked-account actions require a real, separately approved Zalo application.
- Council Bridge route is defined in `tools/reality-proof-council-bridge/handler.ts`. Its Origin gate is not a substitute for an independent production identity/authorization boundary.
- Excel Encryption browser operations are called by `src/features/excel-center/passwordProtectionClient.ts`; the backend requires a trusted proxy peer and bearer token. The current Vite proxy injects the token only in development/preview configuration. Production token delivery is unresolved.
- Excel CSDL is called by `src/features/excel-center/csdlLookupClient.ts`; `tools/excel-csdl-server/CsdlHttpServer.ts` requires a trusted proxy peer and bearer token.

## 3. Internal service-to-service routes — never browser/public ingress

| Route | Method | Owner | Authentication / controls | Edge disposition |
|---|---|---|---|---|
| `/__mysticos/founder-auth/zalo-step-up` | POST | Founder Auth | HMAC-SHA256 service signature, timestamp skew check, 256-bit nonce, persistent replay-consumption store; exact service caller | DENY at browser edge; internal loopback service channel only |
| `/__mysticos/founder-auth/zalo-login` | POST | Founder Auth | HMAC-SHA256 service signature, timestamp/nonce replay protection and linked identity eligibility | DENY at browser edge; internal loopback service channel only |
| `/__mysticos/reality-proof/challenge` | POST | Reality Verifier | `Authorization: Bearer` service token; nonce challenge | DENY at browser edge; internal trusted verifier exchange only |
| `/__mysticos/reality-proof/attest` | POST | Reality Verifier | `Authorization: Bearer` service token; one-time challenge nonce and signed attestation | DENY at browser edge; internal trusted verifier exchange only |

The Reality Verifier README explicitly calls for a trusted TLS-terminating proxy for remote access and lists missing production controls (rate limiting, service identity, secret/key rotation, monitoring and persistent shared nonce-store policy). Its current listener must remain loopback-only.

## 4. Development-only Vite middleware — no production route

| Route | Method | Owner | Source controls | Edge disposition |
|---|---|---|---|---|
| `/__mysticos/council/code-evidence` | POST | Vite `configureServer` plugin | 8 KiB request cap, JSON validation, no-store; no production service/auth boundary established in this middleware | DO NOT ROUTE; migrate only if product requirement and security model are approved |
| `/__mysticos/council/reality-inspection` | POST | Vite `configureServer` plugin | Requires target URL and allowed target hosts to register; optional encrypted idempotency store; handler has no established production auth/edge contract | DO NOT ROUTE; migrate only after separate production architecture and authority review |

A static SPA served by Caddy does not execute Vite `configureServer` middleware. These routes must not be reverse-proxied to a development Vite server in production.

## 5. Operator health endpoints — loopback only

The six Node services with health integration expose fixed `GET /_ops/live` and `GET /_ops/ready` paths. Caddy health is unsupported. These endpoints are for local Operations Manager probes only; deny them at browser ingress and never use their availability as proof of production authority.

## 6. Unresolved controls before any route can be approved

1. Select the canonical HTTPS hostname and certificate/renewal method.
2. Select direct-edge versus managed tunnel/protected edge through a separate deployment decision.
3. Pin the official Caddy Windows artifact version and verify its checksum/signature; establish executable path and service wrapper separately.
4. Complete the route-specific authentication, authorization, Origin/Cookie/Set-Cookie, request-size, rate-limit, timeout, concurrency, cache and logging review.
5. Establish production service identities, protected secret delivery and per-service ACLs. Caddy must not receive backend service credentials.
6. Complete the static SPA release path, immutable asset/cache policy, fallback behavior, and exact static-only route policy.
7. Migrate any required Vite-only handlers to independently tested production services. Decide whether the Council Bridge is actually needed by the production browser and add an approved identity boundary.
8. Add Caddy-specific loopback live/ready health behavior or an approved equivalent, plus route-denial tests for internal and unknown paths.
9. Review failure behavior and the single-host availability risk. No automatic restart or production authority is implied by this inventory.

## 7. Source references

- `vite.config.ts` — development middleware and proxy declarations.
- `tools/founder-auth-server/FounderAuthenticationHttpHandler.ts` and `tools/auth-contracts/FounderStepUpServiceRequest.ts` — Founder browser and internal service routes.
- `tools/zalo-auth-server/ZaloAuthenticationHostPolicy.ts` and `tools/zalo-auth-server/ZaloAuthenticationHttpHandler.ts` — Zalo browser routes and linked Founder flows.
- `tools/reality-proof-council-bridge/handler.ts` — Council Bridge route and request policy.
- `tools/reality-proof-verifier/start.ts` and `tools/reality-proof-verifier/README.md` — internal challenge/attestation routes.
- `tools/excel-encryption-server/start.mjs` and `src/features/excel-center/passwordProtectionClient.ts` — Excel encryption operations.
- `tools/excel-csdl-server/CsdlHttpServer.ts` and `src/features/excel-center/csdlLookupClient.ts` — CSDL lookup.
- `src/core/bicanh/consultation/reality/CouncilRealityInspectionNodeHandler.ts` and `vite.config.ts` — Vite-only reality inspection.
- `src/core/bicanh/evidence/retrieval/BrowserCouncilBicanhCodeEvidenceProvider.ts` and `vite.config.ts` — Vite-only code evidence.


## 8. Current release boundary — reaffirmed 2026-12-13

This inventory remains **inventory-only**. No browser-facing API route, internal service route, Vite-only handler, or operator endpoint is approved for production/public ingress by this update.

- Preserve every existing **DENY**, **DO NOT ROUTE**, and loopback-only disposition above.
- This document does not approve a hostname, TLS topology, Caddy configuration, proxy rule, service credential, production composition, or deployment.
- A route may be reconsidered only through an individual source-backed security review and explicit approval. The review must cover identity/authorization, Origin and cookie semantics, request/resource limits, rate controls, secret delivery, logging, failure behavior, and route-denial tests.
- The 2026-12-13 Worker Runtime test result (1 file / 34 tests PASS) is targeted lifecycle evidence. It does not establish production authentication, trusted Reality Proof authority, API exposure safety, or deployment readiness.
- Internal Node listeners and operator health endpoints remain loopback-only. Development-only Vite middleware must not be reverse-proxied in production.
- Any future approval must update the specific route disposition and its evidence; do not infer approval from a passing test, source presence, or this inventory refresh.

# MysticOS Authority & Identity Bootstrap — Windows local

## Purpose

The unified Windows local coordinator brings the existing Reality Proof, Founder Auth, and optional Zalo setup paths under one entry point. It is a local-development convenience layer, not a trust authority and not a production deployment tool.

## Commands

Run from `ui/command-center` in PowerShell:

```powershell
npm run mysticos:authority
```

This prepares the existing local Founder Auth filesystem/config when it does not exist, asks before capturing an optional Reality Proof baseline candidate, and reports Zalo as optional/disabled.

Read-only preflight:

```powershell
npm run mysticos:authority:check
```

Capture a Reality Proof baseline candidate (MysticOS must already be running on loopback):

```powershell
npm run mysticos:authority:capture-baseline
```

## Trust boundaries and required operator actions

### Reality Proof authority

- The coordinator does not generate or approve a Reality Proof signing authority, bearer token, public trust anchor, or expected target fingerprint.
- A local baseline capture produces a review candidate and paired screenshot only. Review both independently before any fingerprint is provisioned.
- The verifier requires separately provisioned private signing key, access token, public verification key, persistent nonce store, exact target URL/host allowlist, and independently approved expected fingerprint.
- Keep private keys and bearer tokens in the trusted Node process only. Never put them in `VITE_*`, browser code, source control, logs, or chat.
- The local verifier must bind to loopback. This workflow does not expose ports to the LAN.

### Founder Auth

- The existing `mysticos:auth:setup` wizard creates private local directories, NTFS ACLs, and two independent step-up keys. It refuses to overwrite an existing `.env.mysticos-auth.ps1`.
- Setup does not create a Founder credential, Founder registry record, session, or grant.
- Founder credential and identity provisioning remain explicit, authorized, interactive operations:
  `npm run founder:provision` and `npm run founder:identity:provision`.
- The guarded local Auth preflight expects the approved Caddy HTTPS profile and the existing local listeners. If the local Auth config already exists, `mysticos:authority:check` delegates to that preflight; it does not start services.
- If the local config is lost, do not recreate old keys from memory or backups in chat. Follow the documented repair/rotation procedure.

### Zalo Login

- Zalo is optional and remains disabled in this Windows local profile.
- Do not use localhost, HTTP, a fake hostname, or placeholder credentials as a Zalo OAuth callback.
- Enable it only after registering a real Zalo Social API app and configuring its exact public HTTPS callback and server-side secrets. Never expose the App Secret to browser code or `VITE_*`.

## Suggested local sequence

1. Run `npm run mysticos:https:setup` and explicitly trust the local Caddy development CA if using the local HTTPS Founder Auth flow.
2. Run `npm run mysticos:authority`.
3. If a baseline candidate is captured, inspect the JSON and paired PNG. Keep Reality Proof fail-closed until the trust material and baseline are independently approved and provisioned.
4. Provision Founder credential/identity only when authorized and with the approved identity and approval record.
5. Run `npm run mysticos:authority:check` after the local Caddy/Vite profile is running.
6. Leave Zalo disabled unless its real external prerequisites are met.

## Scope

This package is Windows Machine 2 local-development only. It refuses production environments and does not start or deploy services, open firewall ports, modify production configuration, provision authority automatically, or make any GitHub Actions workflow part of the setup.

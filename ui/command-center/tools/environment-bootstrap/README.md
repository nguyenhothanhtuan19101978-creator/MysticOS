# MysticOS Environment Bootstrap

The environment bootstrap is the required entry point for the Command Center development session.

## Commands

- `npm run mysticos:bootstrap:check` — validate the runtime, repository, dependencies, and Reality Proof configuration without starting services.
- `npm run mysticos:bootstrap` — run preflight, start configured Reality Proof services in dependency order, then delegate to the existing Excel/Vite launcher.
- `npm run dev` — alias for the mandatory bootstrap path.

## Runtime contract

The repository declares Node.js 24.18.x and npm 11.16.x. The bootstrap checks those exact minor versions, the Git working tree root, the package manager declaration, and installed dependencies before launching anything.

## Reality Proof behavior

Reality Proof is optional for a local development session but never silently promoted:

- If none of the server-side Reality Proof variables are configured, development may start in **fail-closed mode**. Council evidence remains non-authoritative; this is not a successful Reality Proof verification.
- If any Reality Proof variable is configured, the full configuration is required. Partial configuration blocks startup.
- When fully configured, the bootstrap validates target/allowlist alignment, the SHA-256 baseline format, token length, public/private key pairing, and exact allowed browser origin. It then starts the verifier (default loopback port 5174), waits for its TCP listener, starts the Council bridge (default loopback port 5175), waits for it, and only then starts the existing Excel/Vite launcher.
- A port already occupied by an unknown process blocks startup; the bootstrap will not reuse or kill an unrelated listener. The default Vite development (5173) or preview (4173) port is also checked, and the existing launcher is invoked with Vite strict-port mode to prevent silent fallback to a different origin.
- The browser-side development bridge flag is enabled only after both trusted services become ready.
- A validly formatted fingerprint is not proof of an approved baseline. Baseline review and trust-anchor provisioning remain an explicit out-of-band operation.

Required variables when enabling Reality Proof:

- `MYSTICOS_REALITY_TARGET_URL`
- `MYSTICOS_REALITY_ALLOWED_TARGET_HOSTS`
- `MYSTICOS_REALITY_PRIVATE_KEY_PEM`
- `MYSTICOS_REALITY_ACCESS_TOKEN`
- `MYSTICOS_REALITY_NONCE_DB_PATH`
- `MYSTICOS_REALITY_EXPECTED_FINGERPRINT`
- `MYSTICOS_REALITY_PUBLIC_KEY_PEM`
- `MYSTICOS_REALITY_COUNCIL_BRIDGE_ALLOWED_ORIGINS`

Optional port variables:

- `MYSTICOS_REALITY_VERIFIER_PORT` (default 5174)
- `MYSTICOS_REALITY_COUNCIL_BRIDGE_PORT` (default 5175)

Keep private keys and bearer tokens in protected process/user environment configuration. Never use a `VITE_*` variable for secrets, commit secret values, or print them in logs. The bootstrap does not generate, approve, rotate, or repair signing keys or baseline fingerprints.

## Safety

The bootstrap does not fetch, reset, clean, stage, commit, or push Git changes. It does not overwrite environment files. It starts only the repository's declared local services and stops the child processes it owns when the session exits.

## Current limitation

This entry point still needs to be run on the target Windows workstation and verified there. A GitHub source change cannot prove that the workstation has the required Node/npm versions, environment values, Playwright browser, key material, or trusted baseline.

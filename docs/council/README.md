# MysticOS Council Field Manual

Purpose: one versioned operating guide for work on MysticOS from machine 1 and machine 2.
Status: initial baseline; machine-specific facts must be measured, not guessed.

## Operating rule

- Start each work session with .\scripts\council\council-start.ps1.
- End each work session with .\scripts\council\council-end.ps1.
- Read the latest handoff in SESSION-LOG.md.
- Git commit and current source are authoritative for code; this manual is authoritative for repeatable workflow.
- Do not assume the two machines have identical paths, tools, permissions, or runtime behavior.
- Never claim a check passed unless its command and actual result were observed.

## Start of session

1. Run the start script from the repository.
2. Confirm repository root, machine label, branch, commit, working-tree state, and available tools.
3. Read the latest handoff and identify one concrete objective.
4. Define evidence and completion criteria before editing.
5. If the working tree is dirty, inspect and preserve changes. Never reset or overwrite them to synchronize machines.
6. If the same branch was edited on the other machine, inspect local status and remote tracking before continuing.

## End of session

1. Stop at a clear checkpoint.
2. Run the end script and answer its prompts truthfully.
3. Review the appended entry in SESSION-LOG.md.
4. Run git diff --check and git status --short --branch.
5. Commit and push only after reviewing the full diff and confirming it contains intended changes.
6. On the other machine, fetch and inspect before switching or pulling. Never overwrite uncommitted work.

## Manual index

- ENVIRONMENTS.md — record and compare machine-specific setup.
- SKILLS-AND-TOOLS.md — tool inventory and evidence rules.
- COMMAND-REFERENCE.md — standard PowerShell commands.
- COUNCIL-ARCHITECTURE.md — investigation checkpoint, not a substitute for source code.
- SECURITY-CONTRACTS.md — fail-closed principles and test-evidence requirements.
- TROUBLESHOOTING.md — diagnostics before code changes.
- SESSION-LOG.md — chronological handoffs.
- scripts/council/ — start/end session scripts.

## Updating this manual

Update the relevant page when a repeatable command, environment fact, architecture contract, or troubleshooting procedure changes. Do not copy the full session log into every page. Keep secrets, tokens, credentials, personal access tokens, and private keys out of the repository and logs.

## Status vocabulary

- PASS: the specified check ran and passed.
- FAIL: the specified check ran and failed.
- BLOCKED: work cannot safely continue due to a known blocker.
- NOT VERIFIED: evidence is absent or the check was not run.
- IN PROGRESS: the objective is unfinished.

A blocked run is not a pass. A missing verifier is not proof that verification succeeded.

## Cross-machine verification

Machine 1 and machine 2 are separate physical computers and may have different local environments. Never infer that one machine shares the other's files, node_modules, installed tools, or runtime state.

Before comparing test results across machines, record on each machine:

- Computer name, repository root, current branch, and exact Git HEAD.
- Working-tree status; preserve all local changes.
- Node.js and npm versions.
- Actual locally installed Vitest version and the package.json declaration.
- Lockfile type and state.
- Exact test command, test counts, failures, duration, and actual process exit code.

Run project tests from the application directory that owns the relevant package.json and local dependencies. Do not accept an unexpected npx package-install prompt as proof that the project dependency is missing. Verify the local executable and declared version first.

Compare source commits before attributing different outcomes to environment differences. If commits differ, establish source parity before comparing behavior. If commits match, compare runtime versions, lockfiles, dependency installations, and exact commands.

Do not synchronize by resetting, cleaning, or overwriting either working tree. Fetch and inspect Git state before integrating changes from the other machine.

Current machine 1 evidence (2026-10-11): Vitest 4.1.10; CouncilEvidenceAuthorityEvaluator.test.ts completed with 12 passed and 2 failed; process exit code 1. The observed failures concern file-evidence reason precedence and the expected success reasons array. These are confirmed on this run only; machine 2 has not yet been compared against the same commit and environment.

### Machine 2 verification runbook — next session

Objective: verify that machine 2 can reproduce the relevant machine 1 tests on the same source revision without losing local work. The expected baseline from machine 1 is commit `bce140af`; the handbook-only follow-up commit may advance the branch head without changing the tested source files. Record the exact HEAD actually used for the run.

#### A. Capture machine 2 before changing anything

Open PowerShell, change directory to the existing MysticOS repository root on machine 2, and run these read-only commands. Do not assume machine 2 uses machine 1's path.

```powershell
hostname
git rev-parse --show-toplevel
git status --short --branch
git branch --show-current
git rev-parse HEAD
node --version
npm --version
npm ls vitest --depth=0
node -p "require('./package.json').devDependencies?.vitest ?? require('./package.json').dependencies?.vitest ?? '(vitest not declared in this package.json)'"
Get-ChildItem package-lock.json,pnpm-lock.yaml,yarn.lock -ErrorAction SilentlyContinue | Select-Object Name,Length,LastWriteTime
```

Run the package/dependency commands from `ui/command-center`, the application directory that owns the relevant `package.json`. If the initial repository-root check is performed elsewhere, first record it, then change to the application directory before checking Vitest.

Save the complete output. If `git status` shows any local changes or untracked files, inspect them and preserve them. Do not run `git reset`, `git clean`, destructive checkout commands, or a blind `git pull`.

#### B. Fetch and compare safely

After capturing the initial state, run:

```powershell
git fetch origin
git rev-parse origin/docs/council-field-manual
git log --oneline --decorate -5 --all
git diff --stat HEAD origin/docs/council-field-manual
git status --short --branch
```

Fetching updates remote-tracking references but does not merge them into the working tree. Compare the local HEAD, branch, and diff with `origin/docs/council-field-manual`. If the working tree is dirty, the branch is unexpected, or the local and remote histories diverge, stop and inspect before switching or integrating. Do not discard local work to make the machines look identical. If the working tree is clean and integration is appropriate, use an explicit, reviewed branch-switch/fast-forward plan; verify the resulting HEAD afterward.

#### C. Run the same tests from the application directory

First confirm the source HEAD and local Vitest version. Do not use an `npx` install prompt as evidence that a dependency is missing; do not install or upgrade packages just to force parity. Use the project's local test runner and the same test files/arguments as machine 1:

```powershell
npx vitest run src/core/bicanh/consultation/evidence/__tests__/CouncilEvidenceAuthorityEvaluator.test.ts
npx vitest run src/core/council/work/CouncilDecisionAuthorization.test.ts src/core/council/work/CouncilDecisionRequestFormation.test.ts src/core/bicanh/consultation/daily/__tests__/CouncilDailyWorkAuthorityIntegration.test.ts
```

If `npx` proposes installing a package, decline and investigate the local executable, package declaration, and lockfile first. Do not silently change the command between machines.

#### D. Record evidence and compare

For each command, record: machine name, repository root, branch, exact HEAD, working-tree state, Node/npm/Vitest versions, lockfile, exact command, pass/fail counts, duration, failure names/messages, and process exit code. Machine 1's observed baseline was 14/14 passing in the evaluator test and 18/18 passing across the three related tests, in two separate runs. These are focused tests, not a full project suite.

- If source HEADs differ, do not label the outcome an environment discrepancy; first compare the source revisions.
- If source HEADs match and outcomes differ, compare runtime versions, dependency/lockfile state, exact commands, and failure output.
- If both runs pass, record cross-machine reproducibility for these focused tests only. Do not claim the full suite or production system is verified.
- Do not edit production code merely to make machine 2 match machine 1. Diagnose and capture evidence first.

End the session using the normal council end-of-session procedure and preserve the results in `SESSION-LOG.md`.

## Codex in ChatGPT Apps — authentication verification

Status (2026-10-11): **NOT VERIFIED**. The user reports that Codex was installed or selected under ChatGPT / Apps, but sign-in/authentication could not be verified. The exact app entry and error message are not yet known. Do not record the connection as successful.

### 1. Identify the exact product surface

- In ChatGPT, open the Apps/Plugins area available to this account and inspect the exact displayed name, publisher/description, and connection state.
- Distinguish an app/plugin listed inside ChatGPT from the Codex coding agent. OpenAI documents Codex clients including Codex web, Codex mode in the ChatGPT desktop app, Codex CLI, and the Codex IDE extension. An installed/listed entry alone does not prove authentication is complete.
- If the entry is a third-party app or a different Codex-related plugin, follow that exact entry's authorization flow. Do not assume it grants access to the MysticOS repository.

### 2. Non-destructive checks, in order

1. Confirm ChatGPT is signed in and note which account/workspace is selected. Do not sign out yet.
2. Open the exact app/plugin details. Check whether it says Install, Connect, Sign in, connected, provider error, or restricted by workspace/admin policy.
3. If a Connect/Sign in action is offered, start the official in-product flow once and use the intended account. Review requested permissions before approving.
4. If the browser returns an error, record the exact message, approximate time, browser, and whether ChatGPT remains signed in. Redact email addresses and private identifiers.
5. Test whether the problem is browser-session-specific by opening a private/incognito window or another supported browser and signing in normally. Do not paste credentials into diagnostic pages.
6. If the failure appears network-related, consider a trusted alternate network only when permitted. VPN, proxy, firewall, cookie restrictions, or WebSocket filtering may affect some flows. Do not bypass workplace security controls; ask the administrator if needed.
7. Only after recording evidence, consider reconnecting the exact app. Do not uninstall it, clear all browser data, revoke unrelated connections, or change workspace permissions as an initial step.

Never share passwords, one-time codes, API keys, OAuth URLs containing secrets, browser cookies, or credential files.

### 2a. OpenAI push-notification fallback (confirmed guidance)

OpenAI's login-verification guidance says push approval may arrive in the ChatGPT mobile app when the user is signed in there. If the push does not arrive or login cannot complete, select **Try with email** on the device being used to sign in, if that option is offered, and use the one-time code sent to the account email. See https://help.openai.com/en/articles/9889414-why-am-i-being-asked-to-verify-my-login.

Non-destructive sequence:
1. On the phone, open the official ChatGPT app already in use and check whether it is signed in to the intended account.
2. Check recent phone notifications for a login approval request. Approve only a request the user just initiated; deny unexpected requests.
3. If no push arrives, return to the computer's verification screen and look for **Try with email**, **Try another method**, or another offered option. Use only options actually shown.
4. If no alternative is offered, record the exact screen text and contact OpenAI Support through the official Help Center rather than changing Windows passkeys, removing security credentials, or repeatedly retrying.
5. Never record or share the one-time code, password, recovery key, session cookie, or private login URL.

### 2b. Phone verification encountered during Codex sign-in (observed 2026-10-11)

Observed path: user entered a code from Google Authenticator; the next screen displayed `Phone number required`. The user reports that the phone-verification screen does not offer an SMS choice. This is a separate phone-verification gate and does not prove authentication has completed.

OpenAI's current guidance says Codex in the ChatGPT desktop app may request phone verification. The available delivery methods are SMS or WhatsApp where supported; email, a phone call, or an authenticator-app code does not replace this step. OpenAI currently lists Vietnam (`VN`) as supporting WhatsApp phone verification:
- https://help.openai.com/en/articles/8983040-what-does-phone-verification-look-like
- https://help.openai.com/en/articles/8983038-how-many-phone-numbers-can-i-use-to-complete-the-phone-verification-associated-with-an-openai-account-s-first-api-key-generation

Non-destructive next steps:
1. Confirm the country is Vietnam (`+84`) and use the user's own supported mobile number, following the form's formatting instructions.
2. If the on-screen flow offers or indicates WhatsApp as the delivery method, install the official WhatsApp Messenger app from the phone's official app store, register the user's own number, then return to the Codex flow and follow the delivery prompt. Do not assume a message has been sent until the screen confirms it.
3. If the user cannot or does not want to use WhatsApp, or the phone-verification flow errors despite a supported number, stop repeated attempts and contact OpenAI Support through https://help.openai.com/ with the exact sanitized screen text. Do not use borrowed, disposable, or public SMS numbers.
4. Never record or share the phone number, one-time code, password, QR/session secret, or recovery information in this manual.

Observed status: phone-verification step is **BLOCKED** pending the user's choice/ability to complete the delivery method. Overall Codex authentication remains **NOT VERIFIED** until completion is observed.

### 2c. Phone-verification rate limit encountered (observed 2026-10-11)

User-observed error after repeated phone-verification attempts: `You've made too many phone verification requests. Please try again later.`

Assessment: **BLOCKED by a verification-request limit**. This message does not establish a permanent account lock, nor does it reveal the cooldown duration.

Safe handling:
1. Stop requesting codes and do not keep retrying in a short interval.
2. Do not remove/reconfigure Google Authenticator, uninstall WhatsApp, rotate through phone numbers, use disposable/public numbers, or alter Windows passkey/security settings to work around the limit.
3. Keep the exact error text and note the approximate time it appeared. Never record any one-time code or full phone number in the session log.
4. Retry only after a reasonable pause; OpenAI's public guidance does not specify a guaranteed cooldown duration for this exact message. If a supported number still cannot be verified or the same error persists, contact https://help.openai.com/ and provide the sanitized error text.
5. Distinguish the authentication surfaces: `Enter the one-time authentication code shown in your app` refers to a code from the already-enrolled authenticator app; phone verification is a separate gate. WhatsApp being installed does not prove that OpenAI has selected WhatsApp delivery or sent a code.

Official reference: https://help.openai.com/en/articles/8983040-what-does-phone-verification-look-like

Overall Codex authentication remains **NOT VERIFIED** until successful completion is actually observed.

### 3. Verify repository access separately

Successful sign-in does not prove repository access. After authentication is confirmed, verify the intended account and repository permissions. If the selected Codex client can inspect a local folder or remote repository, begin with a read-only task: identify repository root, branch, and HEAD. Compare those values with local Git commands. Do not authorize writes or ask Codex to edit code until repository identity and read access are confirmed.

### 4. Record evidence

Add to SESSION-LOG.md: date/time, exact ChatGPT surface, displayed app/plugin name, connection state, sanitized error message, browser/client, steps attempted, and observed result. Mark each check PASS, FAIL, BLOCKED, or NOT VERIFIED only according to observed evidence. Never log secrets.

Official references:
- Codex access and supported clients: https://help.openai.com/en/articles/11369540-using-codex-with-your-chatgpt-plan
- Connecting app accounts: https://help.openai.com/en/articles/20001494-connecting-and-managing-app-accounts-in-chatgpt
- Troubleshooting apps: https://help.openai.com/en/articles/20001497-troubleshooting-plugins-apps-in-chatgpt
- Plugins in ChatGPT and Codex: https://help.openai.com/en/articles/20001256

The issue remains **NOT VERIFIED** until the exact surface and failure message are observed and successful authentication is demonstrated.


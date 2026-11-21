# MysticOS Auth Setup — Local

The wizard is a local preparation step, not an authority-provisioning tool.

## Run

From `ui/command-center` in Windows PowerShell:

```powershell
npm run mysticos:auth:setup -- -ConfirmLocal
```

The explicit `-ConfirmLocal` switch confirms this local-only setup without relying on interactive terminal input. Alternatively, run the command without the switch in an interactive PowerShell window and type `LOCAL` when prompted. The wizard refuses production, creates private Founder credential/registry/session/nonce directories, restricts NTFS ACLs to the current user and SYSTEM, generates two independent 256-bit base64url step-up keys, and writes them only to the Git-ignored `.env.mysticos-auth.ps1`. It refuses to overwrite an existing config.

It does not create a Founder credential or Registry record, configure a public hostname, create a Zalo Developer app, ask for the Zalo App Secret, start a service, or deploy anything.

## Founder provisioning and activation

For each new PowerShell session, use one command from `ui/command-center`:

```powershell
npm run mysticos:auth:local
```

The command dot-sources the Git-ignored config, calls `Set-MysticOSFounderProvisioningPaths`, supplies the deterministic local session database path, and runs the read-only Founder Auth preflight as a child process of the same PowerShell script. This is important: environment variables set in a PowerShell child process do not persist into a later, separate `npm run` command. The combined command keeps them available to preflight. It does not provision a Founder, activate Founder Auth, create a database, or enable Zalo OAuth. Missing HTTPS origin, proxy topology, credential, or registry are reported as failures rather than guessed or auto-created. Only an operator already authorized to provision the existing Founder identity should continue. The setup file provides paths; it does not decide who is Founder.

```powershell
npm run founder:provision
npm run founder:identity:provision
```

The provisioning commands prompt locally. Founder secret input is hidden. Use only the already-approved Founder ID and the corresponding approval record/reason; do not invent or auto-create Founder authority.

After both credential and identity registry exist, establish a local HTTPS origin bound to loopback (localhost, 127.0.0.1, or ::1), then activate. The origin must be served by an actual local TLS-enabled proxy/dev server; the current default Vite HTTP listener is not HTTPS, and this wizard does not generate or trust certificates:

```powershell
Enable-MysticOSFounderAuthLocal -AllowedOrigin 'https://localhost:5173' # only if local TLS is configured on this origin
npm run founder:auth:check
```

The activation function rejects non-loopback or non-HTTPS origins and fails closed if either pre-provisioned Founder file is absent. Secrets are loaded into the current PowerShell process only, not system-wide. The preflight is read-only.

## Zalo remains disabled

Zalo OAuth requires a registered Zalo app and an exact HTTPS callback at `/__mysticos/zalo/callback`. With no public HTTPS hostname, the wizard deliberately leaves every Zalo environment variable unset. Do not substitute HTTP, a fabricated hostname, or a Zalo OA integration. Never send the App Secret through chat, source control, terminal transcripts, or logs.

## Recovery

If the generated local config is lost, do not reconstruct or reuse old key values. Remove the local config, rerun the wizard, and rotate any related local service configuration. The wizard never overwrites an existing config automatically.

# MysticOS Auth Setup — Local

The wizard is a local preparation step, not an authority-provisioning tool.

## Run

From `ui/command-center` in Windows PowerShell:

```powershell
npm run mysticos:auth:setup
```

Type `LOCAL` when prompted. The wizard refuses production, creates private Founder credential/registry/session/nonce directories, restricts NTFS ACLs to the current user and SYSTEM, generates two independent 256-bit base64url step-up keys, and writes them only to the Git-ignored `.env.mysticos-auth.ps1`. It refuses to overwrite an existing config.

It does not create a Founder credential or Registry record, configure a public hostname, create a Zalo Developer app, ask for the Zalo App Secret, start a service, or deploy anything.

## Activation gate

First provision the Founder credential and identity registry through the authorized Founder process and establish a local HTTPS origin. Then, in the same PowerShell session:

```powershell
. .\.env.mysticos-auth.ps1
Enable-MysticOSFounderAuthLocal -AllowedOrigin 'https://your-local-origin'
npm run founder:auth:check
```

Activation fails closed if either pre-provisioned Founder file is absent or the origin is not an exact HTTPS origin. Secrets are loaded into the current PowerShell process only, not system-wide.

## Zalo remains disabled

Zalo OAuth requires a registered Zalo app and an exact HTTPS callback at `/__mysticos/zalo/callback`. With no HTTPS hostname, the wizard deliberately leaves every Zalo environment variable unset. Do not substitute localhost, HTTP, a fabricated hostname, or a Zalo OA integration. Never send the App Secret through chat, source control, terminal transcripts, or logs.

## Recovery

If the generated local config is lost, do not reconstruct or reuse old key values. Remove the local config, rerun the wizard, and rotate any related local service configuration. The wizard never overwrites an existing config automatically.

# Council environments: machine 1 and machine 2

## Rules

- Record observed values only. Re-run commands when a machine changes.
- Paths may differ between machines. Do not hard-code one machine's path into shared scripts.
- Never store credentials, tokens, private keys, or secret environment values here.
- The scripts report the current computer name by default. Set $env:COUNCIL_MACHINE = 'MAY-1' or 'MAY-2' in a PowerShell session for a stable human label.

## Initial known facts

| Item | Machine 1 | Machine 2 |
|---|---|---|
| OS / shell | Windows, PowerShell (observed) | Windows, PowerShell (observed) |
| Repository path | Previously reported as D:\Tuấn\Mystic\MysticOS\ui\command-center; verify | Previously reported as T:\MysticOS\ui\command-center; verify |
| Branch at last handoff | council-daily-work-016 | Must inspect at next visit |
| Last known commit | e294df80c8fe0dcb5764443f39a80a2f507547b0 | Must inspect at next visit |
| Node / npm | Capture with commands below | Capture with commands below |
| ripgrep (rg) | Not found on PATH in latest machine-1 session | Not yet confirmed |
| Special issue | No active environment issue confirmed at handoff | Target Vitest invocation was reported to hang; root cause unknown |

These are handoff observations, not a guarantee of current state. Latest live command output takes precedence.

## Capture environment

~~~powershell
$env:COMPUTERNAME
$PSVersionTable.PSVersion.ToString()
Get-Location
Get-Command node, npm, git, rg -ErrorAction SilentlyContinue | Select-Object Name, Source
node --version
npm --version
git --version
git status --short --branch
git rev-parse HEAD
git rev-parse --abbrev-ref HEAD
~~~

If node or npm is unavailable, record that fact; do not install or change policy without a deliberate decision.

## Comparing machines

Compare repository commit, branch, lockfile state, Node/npm versions, available executables, exact test command, exit code, and elapsed time. If one machine hangs and the other passes, capture process state and output from both before changing source code.

## Update policy

Change this file only when a durable environment fact or standard setup instruction changes. Record transient session details in SESSION-LOG.md.

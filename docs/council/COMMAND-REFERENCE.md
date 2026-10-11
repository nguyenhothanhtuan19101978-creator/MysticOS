# Council command reference (PowerShell)

Run commands from the repository root unless stated otherwise. Review any command before use.

## PowerShell command copy/paste convention

When an assistant provides commands intended to run in PowerShell, present them in a clearly labeled PowerShell code block so the interface displays the `</>` code control and the language label `PowerShell`.

- Copy only the commands inside the code block; never copy the Markdown fence or the language label (for example, ```powershell). Those markers are formatting, not executable commands.
- Do not place explanatory prose, prompt text such as `PS T:\MysticOS>`, or output from a previous run inside the command block.
- Prefer a complete, ready-to-run command block and state the working directory when it matters.
- If a command fails, inspect the actual output and exit code before retrying or changing the environment. Do not claim validation passed when the intended tool did not run.

## Session

~~~powershell
.\scripts\council\council-start.ps1
.\scripts\council\council-end.ps1
~~~

## Git inspection

~~~powershell
git status --short --branch
git rev-parse HEAD
git rev-parse --abbrev-ref HEAD
git log -1 --oneline --decorate
git diff --check
git diff --stat
git diff
git branch --show-current
~~~

git fetch origin updates remote-tracking refs but does not merge into the working tree. Use it deliberately when online access is available, then inspect git status -sb. Do not pull into a dirty working tree without reviewing and preserving local changes.

## Environment

~~~powershell
Get-Location
$PSVersionTable.PSVersion
Get-Command node, npm, npx, git, rg -ErrorAction SilentlyContinue | Select-Object Name, Source
node --version
npm --version
git --version
~~~

## Find test files without ripgrep

~~~
Get-ChildItem src -Recurse -File |
  Where-Object { $_.Name -match '\.test\.(ts|tsx|js|jsx)$' } |
  Select-Object -ExpandProperty FullName
~~~

Find current Council tests:

~~~
Get-ChildItem src/core/bicanh/consultation,src/core/council/work -Recurse -File |
  Where-Object {
    $_.Name -match 'CouncilEvidenceAuthorityEvaluator.*test|CouncilBicanhAutonomousEvidenceWork.*test|CouncilWork.*reality'
  } |
  Select-Object -ExpandProperty FullName
~~~

## Targeted verification

~~~
npx vitest run src/core/council/work/CouncilWork.autonomous-evidence.decision-context.production.test.ts --reporter=verbose
npx tsc --noEmit
git diff --check
~~~

Run only commands relevant to the current change. Capture the real exit code immediately after each command, before running another command: $LASTEXITCODE.

For a command that may hang, run it in a separately observable process or terminal and record elapsed time and process state. Do not repeatedly rerun a hung test without gathering new evidence.

## PowerShell-native search

~~~
Get-ChildItem <path> -Recurse -File | Select-String -Pattern 'literal or regex pattern'
~~~

Use the repository's actual scripts and package-manager conventions if they differ. Never report a check as passed unless it ran and exited successfully.

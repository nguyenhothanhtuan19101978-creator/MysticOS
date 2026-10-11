# Council troubleshooting

## Vitest hangs on one machine

Do not immediately modify application code. Compare the same commit and exact command on both machines.

1. Record git rev-parse HEAD, branch, dirty state, Node/npm versions, PowerShell version, and exact test command.
2. Record process start time, whether output appears, and how long it remains active.
3. In another PowerShell window, inspect relevant processes:

~~~powershell
Get-CimInstance Win32_Process |
  Where-Object { $_.Name -match 'node|npm' } |
  Select-Object ProcessId, ParentProcessId, Name, CommandLine
~~~

4. Check whether the process is using CPU or waiting, and whether child processes remain. Do not terminate unrelated processes.
5. Run non-destructive runtime checks:

~~~powershell
node --version
npm --version
node -e "console.log('node-start-ok')"
npx vitest --version
~~~

6. If useful, retry once with a bounded timeout and verbose reporter, preserving original output. Avoid repeated blind retries.
7. Compare environment differences before deciding whether the cause is dependency installation, filesystem access, security software, worker concurrency, or application behavior. Do not assert a cause without evidence.

## ripgrep is not recognized

Use PowerShell-native Get-ChildItem and Select-String commands from COMMAND-REFERENCE.md. Do not install tools solely for a one-off search unless there is a reason.

## Git state differs between machines

1. Run git status --short --branch and git rev-parse HEAD on both machines.
2. Inspect local changes with git diff and git diff --cached.
3. Preserve uncommitted work. Do not use git reset --hard, git clean -fd, or forced pushes as a synchronization shortcut.
4. Fetch remote refs deliberately, then compare ancestry and status.
5. Commit and push reviewed changes on the source machine; only then integrate them on the other machine.

## Test expectation differs from actual result

Capture the complete failure, test setup, provider wiring, input evidence, actual output, and intended contract. Trace implementation before changing expected values. A test name is not proof that its scenario occurred; inspect assertions and execution path.

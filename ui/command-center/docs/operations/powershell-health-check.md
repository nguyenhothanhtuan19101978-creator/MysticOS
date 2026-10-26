# PowerShell health checks

Run these commands from the command-center package. They call the local tools directly, so PowerShell does not depend on npm resolving an executable by name.

```powershell
Set-Location 'D:\MysticOS-Máy 1\ui\command-center'
git status --short --branch
git log -1 --oneline
```

## ESLint

```powershell
& .\node_modules\.bin\eslint.cmd .
if ($LASTEXITCODE -ne 0) { throw "ESLint failed with exit code $LASTEXITCODE" }
```

## TypeScript project build

Use this form; `npm tsc -b` is not a valid npm command.

```powershell
& .\node_modules\.bin\tsc.cmd -b
if ($LASTEXITCODE -ne 0) { throw "TypeScript build failed with exit code $LASTEXITCODE" }
```

## Production build

Run only after TypeScript succeeds:

```powershell
& .\node_modules\.bin\vite.cmd build
if ($LASTEXITCODE -ne 0) { throw "Vite build failed with exit code $LASTEXITCODE" }
```

## Tests

```powershell
& .\node_modules\.bin\vitest.cmd run
if ($LASTEXITCODE -ne 0) { throw "Tests failed with exit code $LASTEXITCODE" }
```

Run the sections separately and share the complete output from the first command that fails. These checks are documented here; this file does not claim that the current branch passes them.

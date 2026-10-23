# Skills and tools inventory

This page defines how to maintain the inventory. It is not a claim that every listed tool is installed on both machines.

## Inventory fields

For each tool, record its name and purpose, where it runs (ChatGPT, machine 1, machine 2, or CI), availability evidence and date checked, required access (never credentials), standard invocation, expected output, limitations, and a fallback that does not change system policy.

## Known development tools

| Tool | Purpose | Verification |
|---|---|---|
| PowerShell | Repeatable Windows commands | $PSVersionTable.PSVersion |
| Git | Branch, commit, diff, synchronization | git --version; git status -sb |
| Node.js | JavaScript/TypeScript runtime | node --version |
| npm / npx | Package scripts and test runner invocation | npm --version; npx --version |
| Vitest | Targeted automated tests | Run documented command and record exit code |
| TypeScript compiler | Static type checking | npx tsc --noEmit when supported |
| ripgrep (rg) | Fast code search | Get-Command rg -ErrorAction SilentlyContinue |

Do not assume rg exists. Use the PowerShell-native fallback in COMMAND-REFERENCE.md.

## ChatGPT Apps, plugins, and skills

Maintain a dated inventory of Apps, plugins, and skills actually available in the current account/workspace. Installation can differ by account or device. Do not infer that a tool is connected merely because its name is known. Do not put tokens or secrets in this repository.

For each integration, document the actual task it can perform, permission scope, and whether explicit user approval is required. Prefer least privilege. An integration is not a substitute for local test output when the claim concerns local execution.

## Evidence rule

A tool being installed is not evidence that a command passed. Record the exact invocation, machine/context, exit status, and relevant output.

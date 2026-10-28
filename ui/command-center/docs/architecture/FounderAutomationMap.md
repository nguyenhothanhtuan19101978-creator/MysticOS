# MysticOS Founder Automation Map

## Operating Principle

**Machine work belongs to automation.
Meaning and decisions remain under Founder control.**

## Automation Classes

### AUTO

- Path Discovery
- Deterministic Replacement
- Formatting
- Test Execution
- Type Checking
- Linting
- Git Verification
- Evidence Collection
- Deterministic Diagnostics

### ASSIST + VERIFY

- Bounded Refactoring
- Runtime Diagnostics
- Regression Remediation
- Evidence Aggregation
- Dependency and Workflow Maintenance

### FOUNDER CONTROL

- Architecture
- Contract Semantics
- Authority
- Evidence Provenance
- Security Boundaries
- Irreversible Migrations
- Final Decisions

## Verification Loop

REQUEST
-> CLASSIFY
-> AUTO / ASSIST + VERIFY / FOUNDER CONTROL
-> EXECUTE
-> VERIFY
-> EVIDENCE
-> FOUNDER APPROVAL

## Goal

Continuously reduce unnecessary manual operations performed by the Founder
without reducing Founder authority over architecture, semantics, governance,
or final decisions.

## Formatter Automation Binding

The repository implements the AUTO formatting class through the command-center workspace:

- `npm run format:staged` formats supported files staged under `ui/command-center` and re-stages those files.
- `npm run format:check` checks changed, staged, and untracked supported files without modifying them.

* `npm run verify` runs the Git whitespace check, changed-file formatting check, TypeScript/production build, and Vitest suite. ESLint remains available through `npm run lint` as an independent check while existing repository-wide lint debt is being remediated.

- The shared `.githooks/pre-commit` hook runs the staged-file formatter before a commit.
- Each local clone opts in once with `npm run hooks:install` from `ui/command-center`.

The formatter only targets changed files; it does not reformat the repository wholesale. If a file has both staged and unstaged edits, the pre-commit formatter fails safely instead of accidentally staging unstaged work. Formatting never commits or pushes. Architecture, contract semantics, security boundaries, and final decisions remain under Founder control.

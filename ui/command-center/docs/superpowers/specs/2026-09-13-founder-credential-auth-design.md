# Founder Credential Authentication Boundary Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Connect provisioned Founder credentials to the existing Founder authentication gateway so valid credentials produce trusted authentication and SecurityContext activation while invalid credentials fail closed.

**Architecture:** A credential-backed authentication authority will consume `FounderCredentialSource`, validate the provisioned credential, verify authentication material and device binding, and produce a `FounderAuthenticationAssertion`. That assertion must continue through the existing `FounderAuthenticationGateway` and `FounderAuthenticationActivation` path; no parallel SecurityContext activation path is permitted.

**Tech Stack:** TypeScript, Vitest, existing MysticOS SecurityContext/authentication modules.

**Spec:** `docs/superpowers/specs/2026-09-13-founder-credential-auth-design.md`

## Global Constraints

- Council/Bí Cảnh architecture MUST NOT change.
- Autonomous evidence acquisition MUST NOT change.
- Evidence Bundle MUST NOT change.
- Founder MUST NOT become the routine Council evidence source.
- Council Work MUST NOT manufacture, promote, or infer authentication state.
- The authentication boundary is the sole origin of trusted authentication state.
- `FounderCredential.founderId` is the identity authority.
- Plaintext Founder secrets MUST NOT be stored in SecurityContext.
- Production-grade credential encryption, vault integration, key management, session/token redesign, MFA redesign, and credential rotation/recovery are OUT OF SCOPE.
- Existing `FounderAuthenticationGateway` MUST remain the authentication orchestration path.
- Existing `FounderAuthenticationActivation` MUST remain the SecurityContext activation path.
- Provisioning remains instance-scoped and in-memory for this milestone.
- Every implementation task MUST use TDD: RED → GREEN → verification.
- Do not commit `node_modules`.

---

## File Map

### Create

- `src/core/security/authentication/FounderCredentialAuthenticationAuthority.ts`
  - Credential-backed authentication authority.
  - Consumes `FounderCredentialSource`.
  - Validates credential completeness.
  - Verifies authentication material.
  - Verifies device binding.
  - Produces `FounderAuthenticationAssertion | null`.
  - Does not mutate SecurityContext.

- `src/core/security/authentication/FounderCredentialAuthenticationAuthority.test.ts`
  - Unit tests for credential-backed authentication behavior.

### Modify

- `src/core/security/authentication/FounderAuthenticationRuntime.ts`
  - Wire the credential-backed authority into the existing production authentication boundary without creating a second SecurityContext path.

- `src/core/security/authentication/FounderAuthenticationProductionIntegration.test.ts`
  - Extend production-boundary tests to prove credential-backed authentication integration.

### Regression-only files

No Council/Bí Cảnh production files should be modified for this milestone.

---

## Task 1: Define the credential-backed authentication authority contract

**Files:**

- Create: `src/core/security/authentication/FounderCredentialAuthenticationAuthority.ts`
- Test: `src/core/security/authentication/FounderCredentialAuthenticationAuthority.test.ts`

**Interfaces:**

Consumes:

```ts
FounderCredentialSource;
FounderCredential;
FounderAuthenticationAssertion;
```

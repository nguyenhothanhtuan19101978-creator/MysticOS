# Founder Credential Provisioning â†’ Credential-backed Authentication Boundary



**Date:** 2026-09-13

**Status:** Proposed â€” awaiting Founder review

**Scope:** MysticOS Founder authentication security boundary

**Worktree:** `security/founder-credential-auth`



## 1. Goal



Establish a real credential-backed Founder authentication boundary that connects the existing Founder credential provisioning capability to the existing authentication and SecurityContext activation pipeline.



The resulting production flow is:



```text

Founder Credential Provisioning

        â†“

Credential-backed Founder Authentication Boundary

        â†“

FounderAuthenticationAssertion

        â†“

FounderAuthenticationGateway

        â†“

FounderAuthenticationActivation

        â†“

SecurityContext VALID / session ACTIVE

        â†“

Council consumes SecurityContext

```



The purpose is to make Founder authentication derive from an authoritative credential boundary rather than allowing downstream Council or work-loop code to manufacture authentication state.



## 2. Scope



### In scope



1. A `FounderCredentialSource` implementation capable of supplying a provisioned Founder credential.

2. A credential-backed authentication authority/boundary that:



   * loads the provisioned credential;

   * validates that the credential is complete;

   * verifies the supplied authentication material against the provisioned credential;

   * derives the Founder identity from the credential;

   * returns a trusted `FounderAuthenticationAssertion`.

3. Integration with the existing:



   * `FounderAuthenticationGateway`;

   * `FounderAuthenticationActivation`;

   * `AuthenticationSecurityContextBridge`;

   * `AuthenticationSessionBinding`.

4. Fail-closed behavior when:



   * no credential exists;

   * credential is incomplete;

   * credential identity is invalid;

   * authentication material is invalid;

   * authentication assertion is incomplete.

5. Tests proving the complete credential-backed authentication path.

6. Regression proof that Council/BÃ­ Cáº£nh behavior remains unchanged.



### Explicitly out of scope



1. Council/BÃ­ Cáº£nh architecture changes.

2. Autonomous evidence architecture changes.

3. Evidence Bundle changes.

4. Founder supplying routine Council evidence.

5. Production-grade secret encryption.

6. Persistent production credential vault implementation.

7. Production session/token redesign.

8. MFA redesign.

9. Authorization expansion beyond the existing Founder authentication activation behavior.



The current in-memory `FounderCredentialProvisioning` implementation is a provisioning boundary for this milestone, not a claim of production-grade secret storage.



## 3. Existing Components to Reuse



The implementation MUST reuse the existing authentication pipeline rather than create a parallel SecurityContext path.



### `FounderCredential`



Existing credential model:



```ts

export interface FounderCredential {

    founderId: string;

    secretHash: string;

    deviceFingerprint: string;

    createdAt: number;

}

```



The credential identifies the Founder and contains the existing secret representation plus device binding information.



### `FounderCredentialSource`



Existing source contract:



```ts

export interface FounderCredentialSource {

    load(): Promise<FounderCredential | null>;

}

```



The source is responsible only for supplying the credential to the authentication boundary.



It MUST NOT mutate `SecurityContext`.



### `FounderCredentialProvisioning`



The current milestone implementation provides an in-memory `FounderCredentialSource`.



Its responsibilities remain limited to:



```text

provision credential

        â†“

retain provisioned credential

        â†“

load credential

```



It MUST fail closed when no credential has been provisioned.



This component MUST NOT be represented as encrypted persistent storage.



### `FounderAuthenticationGateway`



The gateway remains the trusted orchestration point between an authentication source and Founder authentication activation.



It already validates:



* authentication assertion availability;

* authenticated state;

* identity presence;

* authentication timestamp;

* identity consistency.



No duplicate gateway should be introduced.



### `FounderAuthenticationActivation`



This remains responsible for converting a trusted authentication result into an activated SecurityContext.



The credential boundary MUST NOT bypass this activation path.



### `AuthenticationSecurityContextBridge`



The bridge remains responsible for applying trusted authentication state to the request-scoped SecurityContext.



Authentication state must originate at the authentication boundary and flow downstream.



### `AuthenticationSessionBinding`



The existing session binding remains responsible for activating the authenticated session.



No new session mechanism is introduced in this milestone.



## 4. Architecture



The credential-backed authentication boundary is inserted upstream of the existing authentication gateway:



```text

FounderCredentialProvisioning

        â”‚

        â”‚ load()

        â–¼

FounderCredentialSource

        â”‚

        â–¼

Credential-backed Founder Authentication Authority

        â”‚

        â”‚ authenticate()

        â–¼

FounderAuthenticationAssertion

        â”‚

        â–¼

FounderAuthenticationGateway

        â”‚

        â–¼

FounderAuthenticationActivation

        â”‚

        â”œâ”€â”€ AuthenticationSecurityContextBridge

        â”‚

        â””â”€â”€ AuthenticationSessionBinding

                â”‚

                â–¼

        SecurityContext

        â”œâ”€â”€ status: VALID

        â”œâ”€â”€ authentication: AUTHENTICATED

        â”œâ”€â”€ session: ACTIVE

        â””â”€â”€ authorization capabilities

                â”‚

                â–¼

             Council

```



The critical invariant is:



> **Council Work MUST NOT manufacture, promote, or infer authentication state.**



The authentication boundary is the sole origin of trusted authentication state.



## 5. Credential Authentication Contract



The new credential-backed authority should expose a narrow contract equivalent to:



```ts

interface FounderCredentialAuthenticationAuthority {

    authenticate(

        credential: FounderCredential,

        authenticationMaterial: string,

        deviceFingerprint: string,

    ): Promise<FounderAuthenticationAssertion | null>;

}

```



The exact implementation interface may follow existing repository conventions, but responsibility must remain narrowly bounded.



The authority MUST:



1. obtain the provisioned credential through `FounderCredentialSource`;

2. reject a missing credential;

3. reject incomplete credential data;

4. verify the authentication material against the credential's stored representation;

5. verify the device binding;

6. derive `identityId` from `credential.founderId`;

7. produce a trusted authenticated assertion only after successful verification.



The authority MUST NOT directly mutate SecurityContext.



## 6. Authentication Data Flow



A successful authentication must follow:



```text

authentication request

        â†“

credential source

        â†“

provisioned FounderCredential

        â†“

credential validation

        â†“

secret verification

        â†“

device verification

        â†“

FounderAuthenticationAssertion

        â†“

FounderAuthenticationGateway

        â†“

FounderAuthenticationActivation

        â†“

SecurityContext VALID

        â†“

session ACTIVE

```



A failed authentication terminates at the earliest failed boundary.



No failed or incomplete credential may be promoted into authenticated SecurityContext state.



## 7. Fail-Closed Rules



The following conditions MUST result in authentication failure:



| Condition                                 | Result |

| ----------------------------------------- | ------ |

| No provisioned credential                 | Reject |

| Missing `founderId`                       | Reject |

| Missing `secretHash`                      | Reject |

| Missing `deviceFingerprint`               | Reject |

| Missing/invalid `createdAt`               | Reject |

| Authentication material missing           | Reject |

| Authentication material does not verify   | Reject |

| Device fingerprint mismatch               | Reject |

| Assertion has no identity                 | Reject |

| Assertion has no authentication timestamp | Reject |

| Authentication result is unauthenticated  | Reject |



No failure path may create:



```text

AUTHENTICATED

VALID

ACTIVE session

```



inside SecurityContext.



## 8. Secret Handling Boundary



This milestone MUST NOT introduce plaintext secret persistence.



The credential model already stores `secretHash`; the authentication implementation must verify supplied authentication material against the stored representation without placing the plaintext secret into SecurityContext.



SecurityContext may contain authentication metadata such as:



```text

identityId

provider

authenticatedAt

authentication status

session status

capabilities

```



It must not contain the Founder plaintext secret.



### Production encryption boundary



This milestone does **not** establish production-grade encryption.



The architecture intentionally leaves:



```text

credential storage encryption

secret-at-rest protection

production vault integration

key management

```



for a separate security milestone.



## 9. Identity Authority



The Founder identity MUST be derived from the validated provisioned credential.



For a successful credential authentication:



```text

FounderCredential.founderId

        â†“

FounderAuthenticationAssertion.identityId

        â†“

SecurityContext.identity.id

```



The authentication boundary MUST NOT invent a Founder identity independently of the credential.



The Council layer MUST never become an identity authority.



## 10. SecurityContext Activation



Successful authentication must continue through the existing activation path:



```text

FounderAuthenticationAssertion

        â†“

FounderAuthenticationGateway

        â†“

FounderAuthenticationActivation

        â†“

AuthenticationSecurityContextBridge

        â†“

AuthenticationSessionBinding

```



The expected successful state remains:



```text

SecurityContext.status = VALID

Authentication.status = AUTHENTICATED

Session.status = ACTIVE

```



The existing authentication capability behavior remains unchanged.



No additional Council-specific capability is introduced.



## 11. Provisioning Semantics



The current provisioning object is intentionally instance-scoped and in-memory.



Example:



```text

provision(credential)

        â†“

load()

        â†“

same credential

```



A newly constructed provisioning instance with no credential must return:



```text

null

```



This behavior proves fail-closed provisioning semantics but does not constitute persistent storage.



Persistent production credential provisioning is explicitly deferred.



## 12. Testing Strategy



Tests MUST follow TDD and prove the boundary independently before full integration.



### 12.1 Provisioning tests



Existing tests must continue to prove:



1. valid credential can be provisioned;

2. provisioned credential can be loaded;

3. incomplete credential is rejected;

4. unprovisioned source returns `null`.



Current baseline:



```text

FounderCredentialProvisioning.test.ts

3 tests passing

```



### 12.2 Credential authentication boundary tests



New tests must prove:



1. no provisioned credential â†’ authentication rejected;

2. valid provisioned credential + valid authentication material â†’ authenticated assertion;

3. invalid authentication material â†’ rejected;

4. mismatched device fingerprint â†’ rejected;

5. incomplete credential â†’ rejected;

6. successful assertion contains the credential's Founder identity;

7. successful assertion contains a valid authentication timestamp;

8. plaintext secret is not propagated into SecurityContext.



### 12.3 Gateway integration tests



Prove that the credential-backed assertion can enter the existing:



```text

FounderAuthenticationGateway

```



without creating an alternate activation path.



### 12.4 SecurityContext integration tests



Prove successful credential authentication results in:



```text

VALID

AUTHENTICATED

ACTIVE

```



and failed credential authentication leaves the system unauthenticated.



### 12.5 Regression tests



Existing authentication regression must remain green.



Existing Council/BÃ­ Cáº£nh regression must remain green.



Existing autonomous evidence production tests must remain green.



The credential milestone must not alter Council evidence authority or evidence acquisition behavior.



## 13. Acceptance Criteria



The milestone is complete only when all of the following are true:



* [ ] Founder credential can be provisioned through the defined provisioning boundary.

* [ ] Authentication can obtain the credential through `FounderCredentialSource`.

* [ ] Valid credential authentication produces a trusted Founder authentication assertion.

* [ ] Invalid credential/authentication material fails closed.

* [ ] Device binding is enforced.

* [ ] Founder identity originates from the provisioned credential.

* [ ] Existing `FounderAuthenticationGateway` remains the authentication orchestration path.

* [ ] Existing `FounderAuthenticationActivation` remains the SecurityContext activation path.

* [ ] SecurityContext becomes `VALID` only after successful authentication.

* [ ] Authentication becomes `AUTHENTICATED` only after successful verification.

* [ ] Session becomes `ACTIVE` only after successful activation.

* [ ] Plaintext secret is not stored in SecurityContext.

* [ ] No Council/BÃ­ Cáº£nh code is required to authenticate Founder.

* [ ] No Council evidence flow is changed.

* [ ] Authentication regression remains green.

* [ ] Council/BÃ­ Cáº£nh regression remains green.

* [ ] Autonomous evidence production regression remains green.

* [ ] Build remains green.

* [ ] No claim is made that credential storage is production-grade encrypted storage.



## 14. Explicit Non-Goals



This milestone does not solve:



```text

Production-grade credential encryption

        â†“

Production secret vault

        â†“

Production session/token lifecycle

        â†“

MFA hardening

        â†“

Credential rotation/recovery

```



Those remain separate security milestones.



The architectural direction is therefore:



```text

THIS MILESTONE

Credential Provisioning

        â†“

Credential-backed Authentication

        â†“

SecurityContext Activation



NEXT SECURITY MILESTONES

        â†“

Production Secret Protection

        â†“

Production Session/Token Boundary

        â†“

Further Authentication Hardening

```



## 15. Strategic Invariant



MysticOS's Council architecture remains governed by the following invariant:



```text

Founder

  â””â”€â”€ approves governance decisions when required



Council

  â””â”€â”€ autonomously acquires and verifies evidence



Authentication Boundary

  â””â”€â”€ establishes trusted Founder identity/authentication



SecurityContext

  â””â”€â”€ carries trusted authentication state downstream



Council Work

  â””â”€â”€ consumes trusted SecurityContext

```



Founder authentication and Council evidence acquisition are therefore separate authorities.



**Founder authentication MUST NOT become a mechanism for returning to Founder-supplied routine evidence.**



The Council/BÃ­ Cáº£nh autonomous evidence objective remains unchanged.





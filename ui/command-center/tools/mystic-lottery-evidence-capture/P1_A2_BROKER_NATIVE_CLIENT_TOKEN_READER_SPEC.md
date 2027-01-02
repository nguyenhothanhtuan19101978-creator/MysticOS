# P1-A2 Broker Native Client Token Reader — Specification (§8.57)

Date: 2027-01-02  
Status: **PURE PARSER, IDENTITY POLICY AND NATIVE READER SEAM HARNESS — M2 PASS — BROKER INTEGRATION PENDING**  
Machine context: M2 source/worktree; do not transfer historical M1 runtime evidence.

## 1. Purpose and security decision

Replace the incorrect Broker client check that compares the impersonated `TokenUser` SID directly with the Supervisor service SID.

The approved client identity policy is:

1. `TokenUser` must equal the exact configured M2 account SID for `BUSADMIN\\pc`.
2. `TokenGroups` must contain the configured Supervisor service SID exactly once.
3. That service SID group must have `SE_GROUP_ENABLED (0x00000004)` set.
4. That service SID group must not have `SE_GROUP_USE_FOR_DENY_ONLY (0x00000010)` set.
5. Missing, malformed, duplicate, conflicting, disabled, deny-only or unreadable identity data is rejected.
6. The native reader extracts and validates token data only. The existing pure `WindowsP1A2BrokerIdentityPolicy` remains the sole policy decision point.

This specification does not authorize changing the service account, service configuration, Pipe DACL, credentials, Trust ACL, filesystem ACL, production runtime or machine security state.

## 2. Source and project path index

All paths below are relative to the Git repository root:

| Component | Repository path |
|---|---|
| Workstream root | `ui/command-center/tools/mystic-lottery-evidence-capture/` |
| Native Supervisor source | `ui/command-center/tools/mystic-lottery-evidence-capture/windows-supervisor/` |
| Broker host to be integrated later | `ui/command-center/tools/mystic-lottery-evidence-capture/windows-supervisor/WindowsP1A2SigningBrokerServiceHost.cs` |
| Pure policy evaluator | `ui/command-center/tools/mystic-lottery-evidence-capture/windows-supervisor/WindowsP1A2BrokerIdentityPolicy.cs` |
| Existing token parsing reference (not safe to copy without hardening) | `ui/command-center/tools/mystic-lottery-evidence-capture/windows-supervisor/WindowsWorkerTokenProvider.cs` |
| Existing native token API declarations | `ui/command-center/tools/mystic-lottery-evidence-capture/windows-supervisor/WindowsWorkerLaunchPreflight.cs` |
| Current pure policy harness | `ui/command-center/tools/mystic-lottery-evidence-capture/windows-supervisor.tests/` |
| Current test project | `ui/command-center/tools/mystic-lottery-evidence-capture/windows-supervisor.tests/MysticOS.WindowsSupervisor.IdentityPolicy.Tests.csproj` |
| Current test entrypoint | `ui/command-center/tools/mystic-lottery-evidence-capture/windows-supervisor.tests/Program.cs` |
| Cross-machine path index | `HANDOFF_MYSTICOS.md` |

M2 local repository root observed in the operator session:  
`T:\\MysticOs Máy 2\\ui\\command-center`

Do not omit the `ui/command-center/` prefix when addressing files from repository root.

## 3. Component boundaries

Implement as a new, separate native adapter, proposed path:

`ui/command-center/tools/mystic-lottery-evidence-capture/windows-supervisor/WindowsP1A2ClientTokenReader.cs`

Keep three layers separate:

- **Native acquisition:** opens the calling thread's impersonation token only while executing inside `NamedPipeServerStream.RunAsClient`; calls Windows token APIs; owns and closes the token handle and native buffers.
- **Buffer/SID parser:** validates untrusted native buffer shape and returns normalized managed values. Its parser must be testable against synthetic byte buffers without Windows APIs.
- **Pure policy evaluator:** receives normalized TokenUser SID and TokenGroups (SID + attributes), applies the existing exact identity policy, and returns allow/reject. No policy logic belongs in P/Invoke code.

Do not read the Broker process primary token as a substitute for the impersonated pipe-client token.

## 4. Token acquisition contract

Inside the `RunAsClient` callback:

1. Obtain the current thread handle and call `OpenThreadToken` with `TOKEN_QUERY (0x0008)` and `OpenAsSelf = TRUE`.
2. If no thread impersonation token exists, the call fails, the returned handle is invalid, or the token cannot be queried, reject closed. Do not fall back to `WindowsIdentity.GetCurrent()` process identity.
3. Query `TokenType` and require an impersonation token. Query and validate impersonation level according to the minimum required by the pipe server contract; do not silently accept an identification-only token if the server requires impersonation.
4. Wrap the token in an owning `SafeHandle` immediately. Dispose it on every success and failure path.
5. Request only `TOKEN_QUERY`; do not request duplicate, assign-primary, adjust-privilege or other rights.

The native API seam must be injectable so tests can deterministically simulate open/query failures and handle lifetime.

## 5. GetTokenInformation buffer contract

For each information class (`TokenUser = 1`, `TokenGroups = 2`):

1. Perform the documented size query with a null output buffer and zero length. Require the expected `ERROR_INSUFFICIENT_BUFFER (122)` response and a positive required length.
2. Enforce a fixed maximum allocation before allocating. The initial design ceiling is 1 MiB per information buffer; any change requires an explicit rationale and test.
3. Allocate exactly the requested bounded size.
4. Perform the data query and capture the returned length. Reject API failure, zero/negative length, returned length greater than allocated length, or returned length smaller than the minimum structure header.
5. Use checked arithmetic for every offset, count × stride, pointer end and SID length calculation. Reject overflow.
6. Free every allocated buffer in `finally`, including parser exceptions and API failures.

Do not trust the API's group count, returned length, pointers or SID contents merely because the API returned success.

## 6. TOKEN_USER and TOKEN_GROUPS layout validation

Use runtime native layout metadata (`Marshal.OffsetOf` and `Marshal.SizeOf`) for the current process architecture. Do not hardcode x64 offsets or assume pointer size.

For `TOKEN_USER`:

- Verify the returned buffer covers the complete `SID_AND_ATTRIBUTES` structure.
- Validate the SID pointer is non-null and its entire SID byte range is inside the returned buffer.
- Validate the SID structure before converting it to a canonical string.

For `TOKEN_GROUPS`:

- Read the group count only after confirming the count header is present.
- Enforce a fixed maximum group count (initial ceiling: 4096).
- Compute the first-entry offset using the native structure layout.
- Compute `firstEntryOffset + GroupCount × entryStride` with checked arithmetic and require it to be within the returned buffer.
- Validate every entry and every SID pointer independently. A valid first entry does not establish validity of later entries.
- Preserve the raw attributes as an unsigned 32-bit value for the pure evaluator. Do not collapse enabled/deny-only state into a boolean in the reader.

## 7. SID pointer and structure validation

Before calling APIs that dereference a SID pointer or constructing a managed `SecurityIdentifier`:

1. Confirm the pointer is non-null.
2. Confirm its address is at or after the buffer base and does not exceed the returned buffer end.
3. Confirm at least the fixed SID header (8 bytes) remains inside the buffer.
4. Read the sub-authority count only after the header bound check.
5. Compute SID length as `8 + 4 × SubAuthorityCount` with checked arithmetic.
6. Confirm the complete SID range lies inside the same returned buffer.
7. Validate the SID with the Windows SID validation API and verify the API-reported length equals the bounded computed length.
8. Convert to canonical SID string only after all checks succeed. Catch conversion errors and reject closed.

No pointer may be dereferenced before its range has been established. Do not accept pointers into another allocation, outside the GetTokenInformation buffer, or at the end boundary.

## 8. Policy handoff

Return a small immutable managed snapshot, for example:

- `TokenUserSid: string`
- `TokenGroups: IReadOnlyList<WindowsP1A2TokenGroup>`

Pass this snapshot to `WindowsP1A2BrokerIdentityPolicy.Evaluate` with the exact configured account SID and Supervisor service SID.

The evaluator must continue to reject:

- wrong TokenUser;
- missing Supervisor service SID;
- service SID disabled;
- service SID deny-only;
- wrong service SID;
- duplicate service SID;
- conflicting duplicate service SID;
- malformed account or group SID;
- null group collection.

The native reader must not independently return an authorization allow decision.

## 9. Deterministic test matrix

Extend the existing standalone harness or add a separately named parser/adapter test project. Keep it runnable without installing or starting the Windows service. Separate pure buffer-parser tests from Windows interop tests.

### Buffer parser tests (platform-independent)

- valid TokenUser buffer, valid SID;
- valid TokenGroups buffer with zero groups;
- valid TokenGroups buffer with one and multiple groups;
- truncated count header;
- truncated TokenUser structure;
- truncated TokenGroups entry array;
- returned length zero, negative or greater than allocated length;
- required size zero, over 1 MiB, or unexpected size-query error;
- group count above 4096;
- count × stride overflow;
- invalid/overflowing first-entry offset;
- null SID pointer;
- SID pointer before buffer, beyond buffer, or exactly at end;
- SID header truncated;
- sub-authority count producing a SID range beyond buffer;
- malformed SID revision or invalid SID structure;
- valid first group followed by invalid later group;
- attributes preserved exactly, including enabled and deny-only combinations.

### Native seam and ownership tests

- OpenThreadToken failure / no impersonation token;
- invalid token handle;
- TokenType query failure;
- primary token returned where impersonation token is required;
- insufficient impersonation level;
- TokenUser size-query failure;
- TokenUser data-query failure;
- TokenGroups size-query failure;
- TokenGroups data-query failure;
- native API reports returned length larger than allocation;
- token handle disposed exactly once;
- each allocated buffer freed exactly once on success and every failure path;
- parser exception does not leak handle or memory.

### Policy composition tests

- valid account SID + exactly one enabled/non-deny-only service group → allowed;
- every existing evaluator reject case remains rejected when data comes through the adapter;
- no fallback to process identity when impersonation token acquisition fails;
- no authorization result is emitted if either token information class cannot be read completely.

All tests must be deterministic, offline, and use synthetic SID fixtures. Do not create a Windows service or modify local account/ACL state to run them.

## 10. Integration gate (not authorized yet)

Only after parser and native seam tests pass and the source is reviewed:

- integrate the adapter inside the existing `RunAsClient` callback;
- pass the normalized snapshot to the pure evaluator;
- preserve the current Pipe DACL (ReadWrite only for exact Supervisor service SID);
- keep `VerifyBrokerIdentity()` separate; it validates Broker process identity, not client identity;
- reject and close the client on any reader/evaluator error;
- add focused Broker host tests for callback scope, no process-token fallback and fail-closed behavior.

This specification alone does not authorize production integration, service installation/start, live token qualification, ACL changes, account changes, credential operations or live capture.

## 11. Acceptance markers

The implementation phase may claim only:

- `P1A2_TOKEN_BUFFER_PARSER_TESTS=PASS`
- `P1A2_NATIVE_TOKEN_READER_SEAM_TESTS=PASS`
- `P1A2_BROKER_CLIENT_AUTH_COMPOSITION_TESTS=PASS`

These markers do not close P1-A2. Production acceptance remains blocked until the full approved P1-A2 evidence set is satisfied.


## 12. Pure parser implementation checkpoint — 2027-01-02

Source added on `main`:

- `windows-supervisor/WindowsP1A2TokenBufferParser.cs` — parses bounded synthetic/native-layout TOKEN_USER and TOKEN_GROUPS byte snapshots without Windows API calls.
- The parser supports 32-bit and 64-bit pointer layouts, uses checked offset/stride/range arithmetic, caps each returned buffer at 1 MiB and group count at 2048 (matching the existing pure evaluator's stricter maximum), verifies every SID pointer and complete SID byte range is inside the same returned buffer, validates SID revision/sub-authority count, and preserves the complete 32-bit group Attributes value.
- The parser returns normalized SID strings and immutable group records. It does not decide authorization.
- The existing standalone harness now links the parser and includes synthetic buffer tests for valid x86/x64 TokenUser layouts, zero/multiple groups, exact attribute preservation, combined snapshots, truncated structures, invalid lengths/counts/pointer sizes, address overflow, null/out-of-range pointers, truncated/malformed SID structures and a valid first group followed by an invalid later group.
- Parser performs structural SID validation only. The future Windows native adapter must additionally call the Windows SID validation API (e.g. `IsValidSid`) on the already bounded in-buffer SID and verify the native reported SID length before accepting it.

**Not yet verified:** local .NET build/test has not been run against this source checkpoint. Do not report parser tests as PASS until the M2 operator runs the harness from the documented repository root.

**Still not implemented:** OpenThreadToken acquisition, TokenType/impersonation-level validation, GetTokenInformation size/data-query seam, native handle/buffer ownership tests, IsValidSid native validation, Broker integration and production qualification.

Acceptance marker reserved for the next local gate: `P1A2_TOKEN_BUFFER_PARSER_TESTS=PASS`. This marker does not close P1-A2.


## 13. M2 parser verification checkpoint — 2027-01-02 12:02 +07:00

Operator-supplied M2 terminal evidence from repository root
`T:\\MysticOs Máy 2\\ui\\command-center`:

```text
IDENTITY_POLICY_HARNESS=PASS
P1A2_BROKER_IDENTITY_POLICY_AND_TOKEN_PARSER_TESTS=PASS
P1A2_TOKEN_BUFFER_PARSER_TESTS=PASS
```

The operator ran `git pull --ff-only --quiet origin main` successfully immediately before
`dotnet run --project .\\ui\\command-center\\tools\\mystic-lottery-evidence-capture\\windows-supervisor.tests\\MysticOS.WindowsSupervisor.IdentityPolicy.Tests.csproj --configuration Release`.

**Verified on M2:** the combined pure identity-policy and token-buffer-parser harness passed.
This supersedes the earlier local-gate-pending statement in section 12.

**Still not implemented or verified:** native OpenThreadToken/GetTokenInformation acquisition,
TokenType/impersonation-level validation, native IsValidSid/GetLengthSid validation,
native API seam/ownership tests, and Broker host integration. No service, account, ACL,
credential, Trust or production runtime state was changed.

Next bounded implementation step: add the injectable native token acquisition/validation
adapter and deterministic native-API seam tests. Keep it separate from
`WindowsP1A2SigningBrokerServiceHost.AuthenticateSupervisorClient`; Broker integration
remains gated by the separate approval boundary in section 10.


## 14. Native token reader implementation checkpoint — 2027-01-02

New source and test paths on `main`:

- `ui/command-center/tools/mystic-lottery-evidence-capture/windows-supervisor/WindowsP1A2ClientTokenReader.cs`
  - Injectable `IWindowsP1A2TokenNativeApi` seam.
  - Opens only the current thread impersonation token with `TOKEN_QUERY` and `OpenAsSelf=true`.
  - Owns the token through a `SafeHandle` wrapper and owns each information buffer through deterministic disposal.
  - Requires TokenType=Impersonation and impersonation level SecurityImpersonation or SecurityDelegation.
  - Performs bounded two-call `GetTokenInformation` queries for TokenType, TokenImpersonationLevel, TokenUser and TokenGroups.
  - Uses runtime `Marshal.SizeOf` / `Marshal.OffsetOf` metadata to reject unsupported native structure layouts.
  - Calls `IsValidSid` and `GetLengthSid` only after the parser has established that the SID pointer and complete SID range lie inside the returned native buffer.
  - Returns a normalized snapshot only; it does not call the policy evaluator or authorize a client.
- `ui/command-center/tools/mystic-lottery-evidence-capture/windows-supervisor.tests/WindowsP1A2ClientTokenReaderTests.cs`
  - Fake native API tests for successful acquisition and one-time token disposal, OpenThreadToken failure/no fallback, primary-token rejection, identification-level rejection, TokenGroups query failure and native SID validation failure.
- Existing harness project now links the reader and runs the seam tests:
  `ui/command-center/tools/mystic-lottery-evidence-capture/windows-supervisor.tests/MysticOS.WindowsSupervisor.IdentityPolicy.Tests.csproj`
- Existing harness entrypoint:
  `ui/command-center/tools/mystic-lottery-evidence-capture/windows-supervisor.tests/Program.cs`

The parser now accepts an optional native SID-validation callback. The callback is invoked only after structural SID bounds and length have been validated; platform-independent parser tests continue to use the default no-callback path.

**M2 verification complete:** the operator supplied `P1A2_NATIVE_TOKEN_READER_SEAM_TESTS=PASS`, `P1A2_BROKER_IDENTITY_POLICY_AND_TOKEN_PARSER_TESTS=PASS`, and `P1A2_NATIVE_READER_HARNESS=PASS` on 2027-01-02. See section 15.

**Explicitly not done:** no Broker host integration, no `RunAsClient` wiring, no Pipe DACL changes, no service/account/credential/Trust/ACL/runtime changes. The native reader is not production-qualified. The parser's 2048 group ceiling remains intentionally stricter than the draft 4096 ceiling and matches the existing pure policy evaluator.


## 15. M2 native token reader harness verification — 2027-01-02

Operator-supplied terminal evidence from M2 repository root
`T:\\MysticOs Máy 2\\ui\\command-center`:

```text
P1A2_NATIVE_TOKEN_READER_SEAM_TESTS=PASS
P1A2_BROKER_IDENTITY_POLICY_AND_TOKEN_PARSER_TESTS=PASS
P1A2_NATIVE_READER_HARNESS=PASS
```

**Verified on M2:** the expanded .NET Release harness passed, including the native token reader fake-API seam tests and the previously implemented pure identity-policy and token-buffer-parser tests. This supersedes the M2-test-pending statement in section 14.

**Evidence boundary:** this is deterministic harness evidence using synthetic token buffers and a fake native API. It does not prove acquisition/validation of a real Windows named-pipe impersonation token, Broker host integration, service runtime, production authentication or P1-A2 acceptance.

**Still not implemented:** composition tests that feed the normalized native-reader snapshot into `WindowsP1A2BrokerIdentityPolicy.Evaluate`, and production Broker `RunAsClient` integration.

**No machine/security mutation:** no service, account, credential, Pipe DACL, filesystem ACL, Trust, machine identity, production runtime or capture state was changed.

Next bounded step: add pure reader-to-policy composition tests for both allowed and rejected identities. Keep Broker host integration outside scope until separately authorized. P1-A2 remains **OPEN — NOT PASS — PRODUCTION BLOCKED**.

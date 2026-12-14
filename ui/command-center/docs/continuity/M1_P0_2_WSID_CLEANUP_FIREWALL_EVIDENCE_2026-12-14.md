# Machine 1 — P0.2 WSID cleanup and firewall evidence

Date: 2026-12-14  
Repository: `nguyenhothanhtuan19101978-creator/MysticOS`  
Repository branch: `main`  
Machine scope: Machine 1 (Windows)

## Purpose and scope

This record captures the M1 read-only runtime/firewall observations made during the P0.2 continuation. The Wondershare WSID service is an environment component, not a MysticOS service or process. Its removal is recorded as a separate machine-cleanup action and must not be represented as a MysticOS source-code change.

## Operator clarification — WSID removal

The operator clarified that WSID had already been removed in the preceding cleanup workflow; therefore, its later absence from the service registry, process inventory and TCP socket inventory is expected. The earlier assistant interpretation that this absence was an unexplained anomaly was incorrect.

Observed sequence:

- Earlier checkpoint: `WsidService.exe` was reported listening on `0.0.0.0:20271`.
- Event Viewer subsequently returned System / Service Control Manager event **7040** at **2026-12-14 18:09:53**: “The start type of the Wondershare WSID help service was changed from auto start to disabled.”
- Later read-only queries returned no matching WSID/Wondershare service registration, no `WsidService.exe` process, and no TCP connection/listener on port `20271`.
- The operator confirms the service had been removed by the preceding cleanup. Its current absence is therefore expected, not evidence of an unexplained disappearance.

Event 7040 records a startup-type change only. It does not record who made the change, prove the service deletion, or establish when the process exited. No actor attribution or exact removal timestamp is claimed.

## Firewall and Group Policy observations

Operator-supplied command output established:

- Computer Group Policy: domain `ADMIN`, type `Local Computer`; `Local Group Policy` was the only applied GPO displayed.
- The queried registry policy keys under `HKLM:\\SOFTWARE\\Policies\\Microsoft\\WindowsFirewall\` were absent for Domain, Private and Public profiles.
- Earlier firewall profile output reported all three profiles ON, with inbound default block and outbound default allow. The earlier `LocalFirewallRules=N/A` observation was reported as GPO-store-only behavior.
- The effective inbound-Allow query returned rules sourced from `PersistentStore`, `SourceType=Local`. Many returned rules had `LocalPort=Any`; several were application- or service-scoped. No dedicated WSID-named or explicit TCP/20271 rule appeared in the returned list.
- The broad `LocalPort=Any` rules are not, by themselves, proof that every process or service can receive inbound traffic. The returned list did not establish remote-address, interface, profile or application reachability for WSID.

Because WSID was removed, no current WSID listener remains to test. No remote reachability test was performed. No firewall rule, profile, GPO, service, or MysticOS runtime configuration was changed as part of the read-only evidence collection.

## Disposition

- **WSID runtime:** absent in the latest observed process/socket inventory; consistent with the operator-confirmed preceding removal.
- **TCP 20271:** no listener or connection observed in the latest query.
- **Firewall exposure:** no conclusion about historical external reachability is established by these observations.
- **MysticOS source/configuration:** unchanged by this checkpoint.
- **P0.2 / production:** this environment cleanup does not constitute application-level P0 acceptance, Windows process-fencing evidence, or production approval.

## Gate semantics — keep unrelated controls separate

The XOSOMB roadmap defines **B5** as independent archive/key custody. The WSID firewall/service investigation is not B5 evidence and must not be used to close or reopen that gate. Likewise, removing a third-party service does not establish MysticOS process fencing (P1), delegated-writer completeness, termination attestation, or production readiness.

Production remains **BLOCKED** under the existing deployment gates. Preserve the original event and command output as the evidence source; do not infer facts beyond the observations recorded here.

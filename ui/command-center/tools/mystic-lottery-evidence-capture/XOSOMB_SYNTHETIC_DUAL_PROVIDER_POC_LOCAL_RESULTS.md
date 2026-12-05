# MysticOS Synthetic Dual-Provider POC — Local Results

Date: 2026-12-05
Milestone: P5.DO.3c.24

## Package
- Checkpoint: synthetic-ed025379-3a85-4b01-83b2-2d2d53d47024
- Sequence: 1
- Payload bytes: 32768
- Payload SHA-256: E59460FCB00F53D63EC3E291561023B84454F7B19BA7CCA9F5EC536225A9675B

## Local byte comparison
- Source, copy-a, copy-b, restore-a and restore-b compared.
- All three files per directory matched source SHA-256.
- Manifest, signature and payload: 15/15 comparisons passed.

## Previously executed verification
- Ed25519 signature verification: PASS.
- Canonical manifest verification: PASS.
- Payload length and SHA-256 verification: PASS.
- Altered manifest and payload rejection: PASS.
- Initial-checkpoint sequence and previous-digest constraints (sequence=1; previousDigest=null): PASS.
- Multi-checkpoint chain progression: NOT TESTED.
- Local restore drill: PASS.

## Scope and limitations
- All copies and restores are local directories on one machine.
- No live GitHub Release or Google Drive transfer was performed.
- No production checkpoint, production key, OAuth or real application data was used.
- Private test key remains local and must not be uploaded.
- Cloud-provider POC is NOT PASSED / NOT STARTED.
- Owner approval gates A, B and C remain outstanding.
- B5 remains open; production readiness remains blocked.

## File-level SHA-256 evidence
| Copy | File | Bytes | SHA-256 | Match |
|---|---|---:|---|---|
| source | manifest.json | 408 | AC95EF00CB5BE6B789EC336F573174AA2A89C013839B1B38B572FF7B3311DFF7 | True |
| source | manifest.sig | 89 | D072351F5171ECBE962A2DB524AEDA838F37F8C6AE06720B079374B1652D2C7F | True |
| source | synthetic-evidence.bin | 32768 | E59460FCB00F53D63EC3E291561023B84454F7B19BA7CCA9F5EC536225A9675B | True |
| copy-a | manifest.json | 408 | AC95EF00CB5BE6B789EC336F573174AA2A89C013839B1B38B572FF7B3311DFF7 | True |
| copy-a | manifest.sig | 89 | D072351F5171ECBE962A2DB524AEDA838F37F8C6AE06720B079374B1652D2C7F | True |
| copy-a | synthetic-evidence.bin | 32768 | E59460FCB00F53D63EC3E291561023B84454F7B19BA7CCA9F5EC536225A9675B | True |
| copy-b | manifest.json | 408 | AC95EF00CB5BE6B789EC336F573174AA2A89C013839B1B38B572FF7B3311DFF7 | True |
| copy-b | manifest.sig | 89 | D072351F5171ECBE962A2DB524AEDA838F37F8C6AE06720B079374B1652D2C7F | True |
| copy-b | synthetic-evidence.bin | 32768 | E59460FCB00F53D63EC3E291561023B84454F7B19BA7CCA9F5EC536225A9675B | True |
| restore-a | manifest.json | 408 | AC95EF00CB5BE6B789EC336F573174AA2A89C013839B1B38B572FF7B3311DFF7 | True |
| restore-a | manifest.sig | 89 | D072351F5171ECBE962A2DB524AEDA838F37F8C6AE06720B079374B1652D2C7F | True |
| restore-a | synthetic-evidence.bin | 32768 | E59460FCB00F53D63EC3E291561023B84454F7B19BA7CCA9F5EC536225A9675B | True |
| restore-b | manifest.json | 408 | AC95EF00CB5BE6B789EC336F573174AA2A89C013839B1B38B572FF7B3311DFF7 | True |
| restore-b | manifest.sig | 89 | D072351F5171ECBE962A2DB524AEDA838F37F8C6AE06720B079374B1652D2C7F | True |
| restore-b | synthetic-evidence.bin | 32768 | E59460FCB00F53D63EC3E291561023B84454F7B19BA7CCA9F5EC536225A9675B | True |

External destinations touched: NO

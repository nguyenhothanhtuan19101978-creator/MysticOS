# CONTINUITY BRIEF — READ FIRST (2026-12-28)

## Mục đích của tài liệu
Đây là handoff vận hành, không phải nhật ký để người tiếp nhận tự suy luận. Khi mở tài liệu trên bất kỳ máy nào, đọc phần này trước rồi đến checkpoint mới nhất của đúng máy/workstream. Không hỏi người dùng phải làm gì, không yêu cầu nhắc lại bối cảnh. Tự đọc GitHub `main`, đối chiếu log/config/evidence đã có, rồi thực hiện bước tiếp theo trong phạm vi đã được duyệt. Nếu thiếu bằng chứng, thực hiện phép kiểm tra chỉ đọc để lấy bằng chứng; không biến thiếu dữ liệu thành câu hỏi cho người dùng.

## Quy tắc xác định sự thật
1. Mã nguồn và cấu hình hiện tại trên GitHub `main` xác định hành vi dự kiến; log/output thực tế của đúng máy xác định điều đã xảy ra.
2. Mỗi kết luận phải gắn với máy (M1/M2), thời điểm, nguồn và mức độ: **PASS**, **FAIL**, **NOT VERIFIED**, hoặc **HYPOTHESIS**.
3. Không chuyển bằng chứng giữa M1 và M2. Không dùng kết quả test/source review để khẳng định runtime/production đã chạy.
4. Trước khi sửa tài liệu hoặc source, fetch phiên bản mới nhất trên `main`; khi cập nhật file, dùng blob SHA vừa fetch và đọc lại sau commit.
5. Làm trực tiếp trên `main`; không branch/PR, không GitHub Actions CI. Bảo toàn mọi local modification, untracked file, backup và dữ liệu hiện có. Không stage/commit các file ngoài phạm vi.
6. Không yêu cầu PowerShell để đọc source đã có trên GitHub. PowerShell chỉ dùng cho bằng chứng cục bộ, thay đổi cục bộ, gate, commit/push. Trong PowerShell tuyệt đối không dùng `exit` vì sẽ đóng phiên shell; dùng nhánh điều kiện/ `return` phù hợp.
7. Không chạy lại gate đã PASS nếu không có thay đổi liên quan. Không thực hiện thao tác phá hủy hoặc thay đổi quyền/identity/service/task nếu chưa có phê duyệt cụ thể.

## MACHINE-1 RESUME BRIEF — READ THIS FIRST

### Workstream
`MysticOS LotteryEvidenceCapture — P1-A2 Windows Supervisor / native broker`

### Trạng thái đã chốt
- M1 là Windows 10 Pro x64, độc lập trong `WORKGROUP`; không có AD/domain. gMSA không áp dụng.
- ID-01: hướng identity đã chọn là dedicated local worker account, tách biệt với `NT SERVICE\\MysticOSSupervisor`.
- .NET 8 SDK x64 version `8.0.428` đã cài và xác minh PASS; runtimes `8.0.14` và `8.0.34` đã được ghi nhận.
- Node production composition và các targeted tests đã được push trước đó; đây không phải bằng chứng native broker hoặc production acceptance.
- Token-only worker acquisition gần nhất được ghi nhận là fail-closed do xuất hiện SID chưa được phê duyệt `S-1-2-1`; SID `S-1-5-15` (This Organization) cũng xuất hiện trên WORKGROUP và chưa được giải thích. Không thêm hai SID này vào allowlist để làm test pass.
- Các quyết định ID-02…ID-07 và ranh giới provisioning được mô tả tại checkpoint P1-A2 bên dưới. Chưa có quyền tự ý tạo/tinh chỉnh account, credential, logon rights, ACL hoặc Data Root.
- P1-A2 hiện vẫn **OPEN — NOT PASS — PRODUCTION BLOCKED**. Không bật live capture.

### Việc tiếp theo — tự thực hiện, không hỏi người dùng
1. Fetch GitHub `main` HEAD và đọc các file P1-A2 liên quan trước khi hành động: `P1_A2_NODE_PRODUCTION_COMPOSITION_AND_BROKER_CONTRACT.md`, `WindowsWorkerTokenProvider.cs`, `WindowsWorkerLaunchPreflight.cs`, `WindowsJobSession.cs`, `WindowsSupervisorServiceHost.cs`, cùng test tương ứng. Xác định chính xác allowlist/validation hiện hành và các test đang chứng minh điều gì.
2. Đối chiếu checkpoint M1 mới nhất và log thực tế trong cuộc hội thoại. Mọi kết quả M1 mới hơn checkpoint 2026-12-24 phải được ưu tiên; không lặp lại kết luận lịch sử “service chưa tồn tại” nếu đã có output mới về `Get-Service MysticOSSupervisor`.
3. Thực hiện kiểm tra **chỉ đọc** trên M1 để xác định trạng thái hiện tại của service/process, binary path/version/hash, service account, và kết quả token probe gần nhất. Không cài, start/stop/restart service; không build/publish nếu chưa có chấp thuận cho chính bước đó.
4. Truy nguyên vì sao token có SID `S-1-2-1` và `S-1-5-15` từ output/token group thực tế và contract hiện hành. Chỉ đề xuất thay đổi nếu có giải thích được bằng chứng và đánh giá security; giữ nguyên fail-closed. Không mở rộng allowlist theo phỏng đoán.
5. Sau khi có bằng chứng mới, cập nhật phần M1 trong tài liệu này bằng checkpoint có timestamp, exact output/marker, kết luận và một bước tiếp theo duy nhất. Đọc lại file trên GitHub để xác minh commit.
6. Chỉ tiến tới provisioning hoặc thay đổi ACL/credential/logon rights sau khi có phê duyệt riêng, rõ đối tượng và phạm vi. Sau mọi thay đổi được duyệt, kiểm tra targeted gates và runtime evidence tương ứng; chỉ chốt DONE khi điều kiện acceptance liên quan PASS và push `origin/main` thành công.

### Các thao tác bị khóa nếu chưa được duyệt riêng
- Tạo/xóa/đổi mật khẩu worker account hoặc service account.
- Cấp `SeBatchLogonRight`, deny-logon rights, user rights hoặc thay membership nhóm.
- Tạo/đọc/đổi LSA Private Data secret hoặc DPAPI/credential material.
- Sửa filesystem/pipe/service ACL, SID allowlist hoặc integrity level.
- Install/start/stop/restart/reconfigure service; publish/copy binary vào deployment location.
- Thay Data Root, mở route/scheduler hoặc chạy live capture.
- Bất kỳ thao tác nào làm suy yếu fail-closed để vượt qua token test.

### Điều kiện đóng P1-A2
Không đánh dấu PASS chỉ vì build thành công hoặc service ở trạng thái Running. Cần bằng chứng cho toàn bộ đường đi đã phê duyệt: worker identity/token đúng SID và group/privilege/integrity; credential acquisition fail-closed; broker client authentication và pipe ACL; executable/manifest integrity; suspended launch → Job Object assignment → token/process verification → resume; stdio/protocol relay; recovery/shutdown behavior; targeted tests và M1 runtime evidence. Các tiêu chí chính xác phải theo contract P1-A2 hiện hành, không tự bổ sung hoặc bỏ qua.

## MACHINE-2 RESUME BRIEF — XSMB

- Workstream: `Mystic Number Lab / XSMB live collector`.
- Numeric JSON prize normalization đã được sửa, targeted Prettier/ESLint/TypeScript/Vitest PASS trước merge; merge và push đã xác minh tại commit `2bca98463be699f406e526b9ff5fd94c999d271c`.
- Historical archive ngày 2026-12-27 đã được Node đọc lại và SHA-256 đối chiếu PASS; archive không phải bằng chứng scheduled live collection.
- Task `\\MysticOS-XSMB-Live-Collector` đã được kiểm tra principal/profile và daily schedule; lần chạy cũ có result `0x41306` (terminated), không phải success.
- Source compatibility review với Node 24.18.x không phát hiện lý do cần sửa entrypoint, nhưng không chứng minh task đã chạy thành công.
- Scheduled production snapshot và recurring collection vẫn **NOT VERIFIED**.
- Next action: sau lịch 18:35 +07:00 ngày 2026-12-28, thực hiện read-only kiểm tra LastRunTime/LastTaskResult/NextRunTime, status và snapshot tại LocalAppData đúng principal; xác minh schema, ngày, 27 kết quả, fetchedAt và canonical Node contentHash. Không chạy collector thủ công, không sửa task, không ghi đè snapshot.

## Cách tiếp tục khi mở tài liệu
- Chọn đúng workstream theo máy đang làm; không trộn M1 P1-A2 với M2 XSMB.
- Đọc checkpoint mới nhất của workstream đó ở cuối tài liệu; checkpoint mới hơn supersedes kết luận cũ khi nêu rõ điều gì được thay thế.
- Tự thực hiện bước tiếp theo đã ghi. Nếu bước đó là read-only, làm ngay bằng nguồn/công cụ đã kết nối. Nếu bước tiếp theo cần quyền chưa được cấp, dừng ở ranh giới đó và tiếp tục phân tích source/evidence trong phạm vi an toàn; không hỏi người dùng phải chọn việc kế tiếp.
- Kết thúc mỗi phiên bằng một checkpoint cập nhật: trạng thái, bằng chứng mới, việc đã/không làm, rủi ro còn mở, và next action cụ thể có điều kiện hoàn tất.

---

# MysticOS — Handoff / Chuyển máy

> Checkpoint được lập ngày 2026-12-13 (UTC). Nguồn đối chiếu: nhánh `main` trên GitHub.

## Trạng thái repository

- Repository: `nguyenhothanhtuan19101978-creator/MysticOS`
- Nhánh làm việc: `main`
- HEAD đã xác minh: `7a082b3004402420aef86148acb41f41e496747d`
- Commit: `test: cover runtime refresh during quiescence freeze`
- Parent: `f8ef608bb209ad79ee636f1d3e07fed2462aae0a`
- Trạng thái tại lần bàn giao: commit đã push lên `origin/main`; terminal xác nhận `## main...origin/main` (working tree sạch).

## Công việc vừa hoàn tất

1. `e6c07088` — `fix: hold quiescence lease through runtime startup`.
2. `f8ef608b` — `fix: hold quiescence lease through runtime refresh`.
3. `7a082b30` — `test: cover runtime refresh during quiescence freeze`.

Commit mới nhất chỉ bổ sung regression test trong:

`ui/command-center/tools/mystic-lottery-evidence-capture/LotteryEvidenceCaptureWorkerRuntime.test.ts`

Test xác minh refresh bị từ chối khi coordinator ở trạng thái `FREEZING`, runtime chuyển sang `recovery-required`, không đóng generation hiện tại hoặc chạy capture; sau khi freeze bị abort, refresh lại thành công và capture hoạt động.

## Kiểm chứng đã ghi nhận

Theo output terminal của phiên làm việc:

- Prettier: PASS.
- ESLint mục tiêu: PASS.
- TypeScript project build check: PASS.
- Vitest mục tiêu: 1 test file PASS, 42/42 tests PASS.
- `git diff --check`: PASS.
- `git push origin main`: thành công, `f8ef608b..7a082b30`.
- Trạng thái cuối: `main...origin/main`, không có thay đổi chưa commit.

Cảnh báo LF/CRLF xuất hiện với file test là cảnh báo chuyển đổi line ending của Git, không phải lỗi gate.

## Tiếp tục trên máy khác

Từ thư mục clone MysticOS:

1. Chuyển sang `main`.
2. Fetch và đồng bộ fast-forward từ `origin/main`.
3. Xác nhận HEAD bằng hoặc mới hơn `7a082b3004402420aef86148acb41f41e496747d`.
4. Đọc tài liệu này và tiếp tục từ nhiệm vụ kế tiếp.
5. Không chạy lại các gate đã PASS nếu không có thay đổi liên quan.

## Quy tắc làm việc

- Chỉ làm việc trực tiếp trên `main`; không tạo nhánh phụ hoặc PR.
- Đọc mã nguồn, log và cấu hình thực tế; ưu tiên GitHub làm nguồn đối chiếu.
- Bảo toàn dữ liệu và cấu trúc hiện có; không mở rộng phạm vi ngoài yêu cầu.
- Không kích hoạt hoặc theo dõi GitHub Actions CI.
- Chỉ kết luận DONE khi gate liên quan PASS và push `origin/main` thành công.

## XOSOMB completion priority checkpoint — 2026-12-13

The previous checkpoint above records the code verification state at 7a082b30. It is historical and must not be treated as the current repository HEAD.

A prioritized product-completion roadmap was added on GitHub main:
- `ui/command-center/tools/mystic-lottery-evidence-capture/XOSOMB_COMPLETION_PRIORITY_ROADMAP.md`
- Roadmap commit: `6b1921d586b5dff740cc5bb5ba6014031bf1dff3`
- Roadmap baseline reviewed: `53e8dc46ad8306e99934c0701364ec35e1a62fb8`

The roadmap orders work as:
1. P0 — exact-SHA application-level coordinator/source-coverage and regression acceptance.
2. P1 — implement Windows supervisor/process and delegated-writer fencing; current .36 artifact is design only.
3. P2 — offline E2E, adversarial recovery and NTFS durability acceptance.
4. P3 — production composition and operational readiness.
5. P4 — close publisher permission and B1–B6 governance/deployment gates before any live capture.

Source inspection at the reviewed baseline confirms that Worker capture, Worker runtime capture, XOSOMB execution, SQLite recovery restore/drill, manifest v2→v3 migration and read-only diagnostic freeze capability have implementation code. Historical targeted test evidence is recorded in the roadmap with its exact checkpoint scope. Do not represent these historical results as a fresh full-suite PASS on the current main SHA.

The current next action is P0.1: safely synchronize the active machine with origin/main only after inspecting and preserving all local modifications, untracked files and backups; then run the focused P0 tests. Make code changes only for observed test failures or uncovered source callsites.

Production remains BLOCKED. Do not enable live capture, routes, schedulers or research ingestion. Do not create cloud resources or incur costs without explicit authorization. Work directly on main; no branches/PRs; do not run GitHub Actions CI.

## End-of-day handoff — 2026-12-22 — MysticOS-Release-Signer Stage 412.53

### Verified repository state

- Primary project repository: `nguyenhothanhtuan19101978-creator/MysticOS`.
- This handoff document is updated on `main`; exact parent HEAD: `afdbea36338c57a58b9df217dbc1d1e8116dacd3`.
- Release-signer verification repository: `nguyenhothanhtuan19101978-creator/MysticOS-Release-Signer`, branch `main`.
- Release-signer latest verified evidence commit: `506f324db4fbb50d1b0f340031bace4ee94c560f`.
- Stage 412.53 implementation/test commit: `1de8221127105802724c054069cf1119aff35bae`.
- Stage 412.53 evidence artifact: `docs/OFFLINE_TEST_HARNESS_ROOT_ACCEPTANCE_STATE_V2_STAGE_412_53_ENUM_REGISTRY_PROXY_APPLY_CONSTRUCT_PARITY.md`.
- Test: `tests/test_m18r_enum_registry_proxy_apply_construct_parity.mjs`.

### Work completed today

Stage 412.53 — enum registry callable Proxy `apply` / `construct` parity — is **DONE**.

Windows owner-provided execution result:
- 1 test, 1 passed.
- 0 failed, 0 cancelled, 0 skipped, 0 todo.
- Both production and independent reference decoders accepted the valid enum row without invoking callable Proxy `apply` or `construct` traps.
- Marker: `STAGE_412_53_ENUM_REGISTRY_PROXY_APPLY_CONSTRUCT_PARITY=PASS`.

The evidence document was updated on Release-Signer `main` and fetched back for verification:
- Evidence commit: `506f324db4fbb50d1b0f340031bace4ee94c560f`.
- Evidence status: `EXECUTED — Windows targeted test 1/1 PASS`.
- No production decoder, signer/helper, cryptographic, collection-root or acceptance-state behavior was changed in Stage 412.53.

### Next action

Resume with **Stage 412.54** in `MysticOS-Release-Signer`:
1. Fetch the latest `main` HEAD and tree before inspecting or editing.
2. Inspect production and reference decoder behavior plus prior enum-row Proxy trap coverage; choose only a distinct, applicable, evidence-supported gap.
3. Keep the scope bounded; do not duplicate prior traps or modify production without a demonstrated parity defect.
4. Commit directly to `main`, verify the pushed files, then request targeted Windows execution evidence.
5. After a passing Windows log, update the existing Stage 412.54 evidence document on the latest `main` and verify it.

### Global acceptance and safety boundaries

- G5 remains **PARTIAL**; G6/G7 remain **OPEN**.
- V22.5 remains **NOT ACCEPTED**; helper remains **NOT TRUSTED**.
- No collection roots have been calculated.
- Stage 412.53 is a narrow test characterization only. It does not establish complete decoder equivalence, release acceptance, signer/helper trust, or global gate closure.
- Continue direct work on `main`; no branch, pull request or GitHub Actions CI.
- Preserve existing data and local work. Do not rerun gates already evidenced as passing unless a relevant change requires it.
- For the next Windows targeted test, use `git pull --ff-only origin main`, run only the named test, and preserve the actual terminal output.

**Resume phrase:** "Continue MysticOS-Release-Signer from Stage 412.53 DONE. Start Stage 412.54 by fetching the latest main HEAD/tree and inspecting the exact remaining applicable enum-row Proxy behavior. Keep G5 PARTIAL, G6/G7 OPEN, V22.5 NOT ACCEPTED, helper NOT TRUSTED, and collection roots uncalculated."

## Tạm nghỉ / Handoff — 2026-12-24 — LotteryEvidenceCapture P1-A2 (M1)

### Trạng thái repository tại checkpoint

- Repository: `nguyenhothanhtuan19101978-creator/MysticOS`.
- Nhánh: `main`.
- HEAD đã đọc trực tiếp từ GitHub: `f86c16e41787c9e0563d97a19d809535a9e62d97`.
- Commit: `Format Lottery evidence capture production host`.
- Checkpoint này chỉ cập nhật tài liệu; không thay đổi mã nguồn runtime, cấu hình triển khai hoặc trạng thái máy M1.
- Tài liệu cũ về MysticOS-Release-Signer Stage 412.53 ở phía trên là lịch sử riêng, không phải trạng thái hiện tại của P1-A2.

### Công việc đã hoàn tất trong Node production composition

Các thành phần đã được triển khai và push lên `main`:

- `ui/command-center/tools/mystic-lottery-evidence-capture/LotteryEvidenceCaptureProductionHost.ts`
- `LotteryEvidenceCaptureSupervisorEntryPoint.ts`
- `LotteryEvidenceCaptureProductionHost.test.ts`
- `LotteryEvidenceCaptureSupervisorEntryPoint.test.ts`
- `lottery-capture-worker.vite.config.mjs`
- Script `build:lottery-capture-worker`
- Tài liệu `P1_A2_NODE_PRODUCTION_COMPOSITION_AND_BROKER_CONTRACT.md`

Kiến trúc Node đã chốt:
- Một tiến trình headless Node 24.18.x ESM.
- JSONL v1 qua stdin/stdout kế thừa.
- Chỉ hỗ trợ `health`, `lottery.capture`, `xosomb.capture`.
- Không HTTP server, scheduler hoặc background loop.
- Hai worker path dùng chung quiescence coordinator, SQLite attempt ledger/audit sink và immutable object store.
- Node không tự tạo named pipe; native broker chịu trách nhiệm pipe, xác thực client và relay.

Gate đã có bằng chứng PASS trong phiên trước:
- Prettier: PASS.
- ESLint: PASS.
- Vitest: 2 files / 7 tests PASS.
- Vite worker build: PASS (`worker.mjs` 303.98 kB; gzip 64.19 kB).
- TypeScript: PASS ở lần kiểm chứng trước.
- Commit `f86c16e4` đã push thành công lên `origin/main` (từ `0e608636`).

Giới hạn còn mở:
- `directoryEntrySync: not-provided`.
- `hostPowerLossDurability: not-proven`.
- Không được suy rộng các gate Node thành native broker hoặc production acceptance.

### M1 — kết quả kiểm kê gần nhất do người vận hành cung cấp

Máy M1:
- Windows 10 Pro x64, AMD64, build 19045.
- .NET Runtime `Microsoft.NETCore.App 8.0.14` x64 đã có.
- Node.js `v24.18.0` tại `C:\\Program Files\\nodejs\\node.exe`.
- Thư mục native supervisor source tồn tại:
  `tools/mystic-lottery-evidence-capture/windows-supervisor`.
- Worker bundle tồn tại:
  `dist/lottery-capture-worker/worker.mjs`.
- Project tồn tại:
  `tools/mystic-lottery-evidence-capture/windows-supervisor/MysticOS.WindowsSupervisor.csproj` (411 bytes).
- Không có .NET 8 SDK trong kết quả `dotnet --list-sdks` (phần SDK trống).
- Chưa có `bin\\Release\\net8.0-windows`, `bin\\Debug\\net8.0-windows` hoặc `obj`.
- Không tìm thấy `MysticOS.WindowsSupervisor.exe` trong phạm vi kiểm kê.
- Thư mục `tools/mystic-lottery-evidence-capture/deployment` chưa tồn tại.

Dịch vụ và tiến trình:
- Truy vấn Windows Services: `NO_MATCHING_SERVICE`.
- Truy vấn Processes: `NO_MATCHING_PROCESS`.
- `sc.exe` truy vấn chính xác báo lỗi 1060: service chưa được cài đặt.
- Đây là bằng chứng không có service/process tương ứng tại thời điểm kiểm tra; không chứng minh executable không tồn tại ngoài phạm vi đã quét.

Token evidence:
- PowerShell PID 5856 chạy dưới `ADMIN\\Admin`, TokenUser SID `S-1-5-21-3186558592-541748550-4220945294-1002`.
- Đây chỉ là token của PowerShell người vận hành, KHÔNG phải token của supervisor service.
- Chưa có TokenUser, TokenGroups và privilege state của tiến trình supervisor vì service chưa được cài/khởi chạy.
- Không được dùng SID trên làm supervisor SID, worker SID hoặc client SID.

### P1-A2 — quyết định và chính sách

ID-01 đến ID-03, ID-05 đến ID-07 đã được người dùng chốt; provisioning trên M1 vẫn chưa được cho phép:
- ID-01: dedicated local worker account `MysticLotteryWorker`, khác `NT SERVICE\\MysticOSSupervisor`; tài khoản chưa được tạo và SID thật chưa được xác minh.
- ID-02: local standard user, chỉ thuộc nhóm `Users`; không thuộc Administrators, không interactive/RDP/console.
- ID-03: worker token và supervisor identity tách biệt; worker không được đọc journal/signing key hoặc điều khiển service. ACL tương ứng chưa được provision.
- ID-04: broker client SID allowlist vẫn CHƯA CHỐT; không được suy đoán từ token ADMIN, supervisor SID hoặc service SID.
- ID-05: `LogonUserW(LOGON32_LOGON_BATCH)`; `SeBatchLogonRight` và deny-logon rights chưa được provision.
- ID-06: restricted primary token, Medium integrity `S-1-16-8192`; xóa privilege khỏi worker token ngoại trừ `SeChangeNotifyPrivilege`; tuyệt đối không có `SeImpersonatePrivilege`, `SeDebugPrivilege`, `SeBackupPrivilege`, `SeRestorePrivilege` hoặc `SeAssignPrimaryTokenPrivilege`.
- ID-07: credential lưu bằng LSA Private Data, secret name `MysticOS\\LotteryCaptureWorkerCredential`; chưa tạo secret hoặc cấp quyền truy cập secret.

### Native supervisor / token launch — implementation update

API launch đã chọn: `CreateProcessWithTokenW`, vì token thực tế của service có `SeImpersonatePrivilege=enabled`; không cấp hoặc bật thêm privilege cho Supervisor. Microsoft xác nhận API này yêu cầu `SE_IMPERSONATE_NAME`, trong khi `CreateProcessAsUserW` thường yêu cầu `SeIncreaseQuotaPrivilege` và có thể cần `SeAssignPrimaryTokenPrivilege`.

Source hiện có trên `main`:
- `WindowsWorkerLaunchPreflight.cs`: chỉ cho phép service đi tiếp khi `SeImpersonatePrivilege` hiện diện và đang enabled; không thay đổi privilege.
- `WindowsWorkerTokenProvider.cs`: đọc LSA Private Data, `LogonUserW(LOGON32_LOGON_BATCH)`, kiểm tra TokenUser/TokenGroups, tạo restricted primary token với worker SID + `BUILTIN\\Users` restricting SIDs, xóa privilege không được duyệt, đặt Medium integrity và kiểm tra token.
- `WindowsJobSession.cs`: overload launch với primary token rõ ràng; yêu cầu Unicode environment block tường minh; tạo suspended bằng `CreateProcessWithTokenW`, gán Job Object, xác minh token của process đang suspended, ghi process incarnation rồi mới ResumeThread.
- `WindowsSupervisorServiceHost.cs`: lấy worker token trước journal open và trước trạng thái RUNNING; mọi lỗi acquisition dừng service fail-closed.

Runtime/provisioning chưa hoàn tất:
- `MysticLotteryWorker` chưa được tạo; SID chưa có.
- `SeBatchLogonRight`, LSA Private Data secret và worker filesystem ACL chưa được provision.
- Service chưa thể vượt `worker-token-acquisition` cho đến khi các mục trên được cấp phép và cấu hình đúng.
- Named pipe, client token authentication, pipe DACL, signed deployment manifest/hash verification, fixed environment-block builder, child stdio relay và broker end-to-end vẫn chưa được triển khai.
- Không được chạy live capture. P1-A2 vẫn OPEN / NOT PASS / PRODUCTION BLOCKED.

Source SHA hiện tại:
- `WindowsJobSession.cs`: `56fc6f27f0e4112a203394ef2118088db7ea43d3`.
- `WindowsSupervisorServiceHost.cs`: `309bcfa47be1fb943ba752ddb17392f470db3dde`.
- `WindowsWorkerLaunchPreflight.cs`: `8717bdeb1d46dd7d69726af672e9dc15c960d7d7`.
- `WindowsWorkerTokenProvider.cs`: `c3b1dc11f6905c89a5bc7036def763255732e3dd`.
- `MysticOS.WindowsSupervisor.csproj`: `62904b85ddbba7dd98981af6e2bef4847d4151a4`.
### Quyết định mới nhất — cài .NET 8 SDK x64

Người dùng đã **cho phép cài .NET 8 SDK x64 trên M1**.
- Phạm vi được duyệt hiện tại: cài SDK và xác minh SDK/runtime/architecture.
- Trợ lý đã cung cấp lệnh cài qua `winget` với package `Microsoft.DotNet.SDK.8`, scope machine, architecture x64.
- Người dùng đã chạy lệnh cài và cung cấp output terminal xác nhận cài đặt thành công.
- Installer: `Microsoft.DotNet.SDK.8`, version `8.0.428`, package x64; installer hash verified; package báo `Successfully installed`.
- `dotnet --list-sdks`: `8.0.428 [C:\\Program Files\\dotnet\\sdk]`.
- `dotnet --list-runtimes`: `Microsoft.NETCore.App 8.0.14` và `8.0.34` tại `C:\\Program Files\\dotnet\\shared\\Microsoft.NETCore.App`.
- Marker do người dùng cung cấp: `DOTNET8_SDK_X64_INSTALL=PASS`.
- Kết luận: .NET 8 SDK x64 đã cài và xác minh PASS trên M1.
- Chấp thuận hiện tại chỉ bao gồm cài đặt/xác minh SDK. Chưa có chấp thuận build/publish.
- Chưa được phép đăng ký/khởi chạy service, tạo worker account, cấp logon rights, tạo credential, thay ACL hoặc thay đổi Data Root.

### Việc tiếp theo khi tiếp tục

1. SDK 8.0.428 x64 đã được cài và xác minh PASS; không cần chạy lại installer.
2. Bước tiếp theo là xin chấp thuận phạm vi riêng để build native supervisor tại chỗ. Nếu được duyệt, chỉ build local và kiểm tra artifact; không publish/install/start service.
3. Trước mọi tích hợp runtime, phải hoàn tất broker, worker token, named pipe/client authentication, deployment manifest và M1 acceptance.

### Trạng thái tổng thể / Resume

- Node production composition: source/gates đã PASS theo bằng chứng nêu trên.
- Native supervisor: source tồn tại; build artifact chưa có trên M1.
- .NET 8 SDK: `8.0.428` x64 — INSTALLED / VERIFIED PASS; runtimes `8.0.14` và `8.0.34`.
- Windows service: chưa cài, chưa chạy.
- Worker account/credential/logon right/ACL: chưa tạo/chưa thay đổi.
- Native broker, worker token và named pipe/client authentication: chưa triển khai.
- P1-A2: **OPEN — NOT PASS — PRODUCTION BLOCKED**.
- Không bật live capture, scheduler, route hoặc research ingestion.
- Tiếp tục trực tiếp trên `main`; không tạo branch/PR; không chạy GitHub Actions CI.

**Resume phrase:** "Tiếp tục MysticOS LotteryEvidenceCapture P1-A2 từ handoff 2026-12-24. .NET 8 SDK 8.0.428 x64 đã cài và xác minh PASS trên M1. Hỏi chấp thuận riêng trước khi build native supervisor; không publish/install/start service hoặc tạo account/credential/ACL. Giữ P1-A2 OPEN — NOT PASS — PRODUCTION BLOCKED; phân biệt token PowerShell PID 5856 với supervisor token."


## P1-A2 continuation — fixed worker environment block source slice

- Added `ui/command-center/tools/mystic-lottery-evidence-capture/windows-supervisor/WindowsWorkerEnvironmentBlock.cs`.
- The block is Unicode and double-null terminated. Its complete source allowlist is `NODE_ENV=production`, `PATH=<Windows System32>`, `SystemRoot=<Windows directory>`, and `WINDIR=<Windows directory>`; no Supervisor environment values are copied.
- Added a typed `WindowsJobSession.LaunchSuspendedThenResume(..., SafeKernelHandle, WindowsWorkerEnvironmentBlock)` overload. It delegates to the existing explicit-token path, which still creates suspended, assigns the Job Object, verifies the child token, records process incarnation and only then resumes.
- Added `--windows-worker-environment-smoke` to the native executable. This has NOT yet been run on M1.
- Contract updated: `ui/command-center/tools/mystic-lottery-evidence-capture/P1_A2_NODE_PRODUCTION_COMPOSITION_AND_BROKER_CONTRACT.md`.
- Source SHAs:
  - `WindowsWorkerEnvironmentBlock.cs`: `52a58f8a0522208672e5ae3a82d48e2fc9679247`.
  - `WindowsJobSession.cs`: `04c239990a4b7bd884f46b87469e92c4a98e7111`.
  - `Program.cs`: `12aecd0863fa5f31cd2e95aeb4e422e93bac8739`.
  - Contract: `5849e05214e4b166f28551428864a7a73b70c2fa`.
- GitHub source commits on `main`: `464b0705`, `23db83ae`, `e403b6e7`, `a4c77e95`, `e3f72d2f`, `a7942460`. No local build or runtime verification is implied by these source commits.
- Next M1 action: fast-forward sync, Release build, run `--windows-worker-environment-smoke`, then rerun `--windows-worker-preflight-smoke` only if the build output indicates the executable was rebuilt successfully. Do not start the service or provision worker account, batch right, LSA secret or ACL.
- P1-A2 remains **OPEN — NOT PASS — PRODUCTION BLOCKED**. Remaining major source work includes signed deployment-manifest verification, named-pipe DACL/client authentication and child stdio relay. Broker client SID allowlist remains unresolved.

## Tạm nghỉ / Handoff — 2026-12-25 — LotteryEvidenceCapture P1-A2 (M1)

### Repository và checkpoint mới nhất

- Repository: `nguyenhothanhtuan19101978-creator/MysticOS`.
- Nhánh làm việc: `main`; mọi thay đổi tiếp tục trực tiếp trên `main`, không branch/PR.
- Handoff được cập nhật sau khi M1 đồng bộ và kiểm chứng native supervisor source mới nhất.
- Bằng chứng đồng bộ M1: fast-forward từ `146de116` đến `2bddbfed`, sau đó nhận bản sửa lỗi compile cho verifier; output M1 xác nhận build và smoke hoàn tất. Khi tiếp tục, fetch GitHub `main` để lấy HEAD chính xác mới nhất trước khi sửa code.
- Commit sửa compile đã được đưa lên `main`: đổi tên pattern variable `verifyUntil` thành `retiredVerifyUntil` trong `WindowsEd25519SignatureVerifier.cs`, tránh CS0136; không thay đổi chính sách thời hạn key lifecycle.

### M1 evidence — native build và smoke PASS

Người vận hành đã cung cấp output thực tế:

- .NET Release build: `Build succeeded`, 0 Warning, 0 Error.
- Ed25519 RFC 8032 positive: PASS.
- Ed25519 tamper rejection: PASS.
- Signed deployment manifest positive: PASS.
- Manifest digest rejection: PASS.
- Revoked key rejection: PASS.
- Worker environment allowlist: PASS.
- Worker environment không kế thừa biến ngoài allowlist: PASS.
- Unicode double-null environment block: PASS.
- Worker preflight `SeImpersonatePrivilege` enabled: PASS.
- Worker preflight missing privilege: fail-closed PASS.
- Worker preflight disabled privilege: fail-closed PASS.
- Marker do người vận hành cung cấp: `P1_A2_ED25519_BUILD_AND_SMOKE=PASS`.

Đây chỉ là bằng chứng M1 cho native compile, crypto primitive và các smoke test nêu trên. Không suy rộng thành signed deployment acceptance, broker acceptance hoặc production readiness.

### Source hiện có và ranh giới chức năng

Các thành phần liên quan đã có trên `main`:

- `WindowsEd25519SignatureVerifier.cs`: parser keyring schema v1, kiểm tra key lifecycle, xác minh detached Ed25519 attestation, digest manifest và fail-closed đối với key revoked/invalid.
- `Program.cs`: smoke entrypoint `--windows-ed25519-smoke`.
- `MysticOS.WindowsSupervisor.csproj`: dependency `BouncyCastle.Cryptography` được pin version `2.7.0`.
- `WindowsWorkerEnvironmentBlock.cs`: environment block cố định gồm `NODE_ENV=production`, `PATH` tới System32, `SystemRoot`, `WINDIR`; Unicode double-null; không kế thừa environment của Supervisor.
- `WindowsWorkerLaunchPreflight.cs`: yêu cầu `SeImpersonatePrivilege` hiện diện và enabled; không tự bật hoặc cấp privilege.
- `WindowsWorkerTokenProvider.cs`: acquisition LSA secret + batch logon + restricted token; chỉ hoạt động khi các đầu vào được provision đúng và vẫn fail-closed.
- `WindowsJobSession.cs`: explicit primary-token launch qua `CreateProcessWithTokenW`, suspended → Job Object → verify child token → record incarnation → resume.
- `WindowsSupervisorServiceHost.cs`: worker-token acquisition trước journal open và trước trạng thái RUNNING.

### Trust anchor và deployment manifest — blocker còn mở

Đối chiếu source MysticOS xác nhận release keyring schema v1:

- Root fields chính xác: `schemaVersion`, `keys`.
- Entry fields chính xác: `keyId`, `algorithm`, `publicKeyPem`, `status`, `notBefore`, `notAfter`, `verifyUntil`.
- Timestamp canonical UTC ISO với millisecond precision.
- Tối đa một key `active`; key `retired` cần `verifyUntil`; key `revoked` luôn bị từ chối.
- Keyring phải được cung cấp độc lập với artifact đang xác minh; không lấy trust anchor từ manifest, worker bundle hoặc thư mục artifact không đáng tin.

Bằng chứng hiện có chưa xác nhận keyring production thực tế đã được provision hoặc phân phối độc lập. Repo `MysticOS-Release-Signer` không có `trust/` ở root; chưa tìm thấy file keyring/public key production trong vị trí đã kiểm tra. Không dùng RFC 8032 test key làm production key. Không tạo keyring giả, không commit private key, không tự chọn public key hoặc path trust anchor.

Verifier hiện là crypto primitive nhận keyring/manifest qua tham số; chưa tích hợp fixed trusted-keyring path, ACL/reparse-point validation, manifest inventory hoặc service startup gate. Attestation P1-A2 dùng domain-separated message riêng:
`MysticOS P1-A2 deployment manifest v1\nsha256:<digest>\n`.
Không mặc định tương thích byte-for-byte với release-provenance envelope hiện hữu; việc dùng chung keyring schema không đồng nghĩa cùng signed-message format.

### Quyết định và giới hạn provisioning vẫn giữ nguyên

Đã được duyệt về mặt thiết kế nhưng chưa được phép provision:

- Worker account: `MysticLotteryWorker`, dedicated local account.
- Logon type: `LOGON32_LOGON_BATCH`; `SeBatchLogonRight` chưa cấp.
- Group: chỉ local `Users`.
- Restricted primary token, Medium integrity `S-1-16-8192`; chỉ giữ `SeChangeNotifyPrivilege`.
- LSA Private Data secret name: `MysticOS\\LotteryCaptureWorkerCredential`; chưa tạo.
- Worker filesystem ACL chưa được cấp.
- Credential không được đưa vào JSON, environment, command line, source hoặc log.
- Supervisor identity: `NT SERVICE\\MysticOSSupervisor`; không cấp/bật thêm privilege.
- Supervisor preflight phải fail-closed nếu `SeImpersonatePrivilege` thiếu hoặc disabled.
- Named-pipe client SID allowlist vẫn CHƯA CHỐT; tuyệt đối không suy ra từ ADMIN SID, Supervisor SID hoặc Worker SID.

Các thao tác tạo Worker account, cấp batch right, tạo LSA secret, cấp LSA access hoặc thay worker ACL đều cần chấp thuận riêng. Không thực hiện trong bước tiếp theo nếu chưa được duyệt.

### Trạng thái máy M1 và service

- .NET SDK x64 `8.0.428` đã cài/xác minh trước đó.
- Windows service `MysticOSSupervisor` đã được cài theo phạm vi chấp thuận trước; service account là `NT SERVICE\\MysticOSSupervisor`, start type demand.
- Journal directory ACL đã được cấu hình theo phạm vi chấp thuận trước: SYSTEM, local Administrators và service SID.
- Service startup trước đây fail-closed tại token preflight vì `SeIncreaseQuotaPrivilege` và `SeAssignPrimaryTokenPrivilege` thiếu; `SeImpersonatePrivilege` hiện diện/enabled. Sau thay đổi, preflight chỉ yêu cầu `SeImpersonatePrivilege`.
- Service không được start để thử production ở checkpoint này. Worker token acquisition vẫn sẽ fail nếu account, batch right, LSA secret và quyền đọc secret chưa được provision.
- Không có bằng chứng live capture đã chạy.

### Next action khi tiếp tục

1. Fetch HEAD và source tree mới nhất trên `main`; không dựa vào SHA cũ trong các đoạn handoff lịch sử.
2. Đọc source/config hiện tại để xác định chính xác deployment root và các đường dẫn thực tế của Node executable, `dist/lottery-capture-worker/worker.mjs`, production config. Không tự suy đoán hoặc tạo deployment folder.
3. Chốt manifest schema inventory tối thiểu cho đúng các file runtime được launch; mỗi entry cần path tương đối an toàn, byte length và SHA-256. Manifest phải ràng buộc schema/version, profile và các đường dẫn cố định; reject file thừa/thiếu, symlink/reparse point, path traversal và digest mismatch.
4. Chỉ sau khi xác nhận có keyring production thực tế được phân phối độc lập và vị trí tin cậy của nó, mới tích hợp fixed keyring loader + manifest verification vào startup trước Worker process creation/service RUNNING.
5. Sau đó mới triển khai named-pipe server, client process/token authentication, pipe DACL và stdio relay. Client SID allowlist cần quyết định riêng trước khi cấu hình ACL.
6. Chưa start service, chưa chạy live capture, không provision account/secret/right/ACL và không thay đổi Data Root.

### Trạng thái chốt

- Node production composition và các gate đã báo PASS theo checkpoint trước.
- Native Release build + Ed25519/environment/preflight smoke trên M1: PASS.
- Production trust anchor/keyring: NOT PROVISIONED / NOT VERIFIED.
- Deployment manifest inventory + fixed-path verification: NOT IMPLEMENTED.
- Named-pipe broker/client authentication/stdio relay: NOT ACCEPTED.
- Worker account, batch right, LSA secret và worker ACL: NOT PROVISIONED.
- Client SID allowlist: UNRESOLVED.
- Live capture: NOT AUTHORIZED.
- **P1-A2: OPEN — NOT PASS — PRODUCTION BLOCKED.** Manifest's third artifact (production config), approved deployment root, fixed trust paths, inventory verifier and service startup gate remain outstanding.

**Resume phrase:** "Tiếp tục MysticOS LotteryEvidenceCapture P1-A2 từ handoff 2026-12-25. M1 đã xác nhận Release build + Ed25519/environment/preflight smoke PASS. Bước kế tiếp: đọc source/config trên main để xác định deployment root và chính xác các đường dẫn Node, worker.mjs, production config; chốt manifest inventory. Trust anchor production chưa provision/verify; không dùng test key. Không start service, không live capture, không tạo Worker account/secret/batch right/ACL; client SID allowlist còn unresolved. Giữ P1-A2 OPEN — NOT PASS — PRODUCTION BLOCKED."


## Tạm nghỉ / Handoff — 2026-12-26 — LotteryEvidenceCapture P1-A2 (M1)

### Điểm dừng phiên làm việc

- Người vận hành tạm nghỉ; sẽ tiếp tục trực tiếp trên máy M1 sau khi về nhà.
- Repository `main` được xác nhận tại HEAD `2fb708dbb8faf71750b7a1151dd3a81fc7c404f7` trước khi ghi checkpoint này.
- Phiên này thực hiện source audit và cập nhật handoff; không chạy build, không chạy service, không thực hiện capture và không thay đổi account, privilege, LSA secret, ACL hay Data Root trên M1.

### Source audit trên `main` — kết quả đã xác nhận

- Node production composition root hiện có: `openLotteryEvidenceCaptureProductionHost()` khởi tạo coordinator, SQLite attempt ledger/audit sink, immutable filesystem store và hai worker capture thực tế (Lottery + XOSOMB) cùng HTTPS transports.
- Node supervisor entrypoint hỗ trợ JSONL protocol v1 qua stdin/stdout, gồm `health`, `lottery.capture`, `xosomb.capture`; entrypoint không tự tạo HTTP listener, named pipe hoặc upstream service.
- Vite config tạo Node 24 ESM bundle `worker.mjs`.
- Không tìm thấy production caller cho các operation capture trong code search trên repository. `WindowsSupervisorServiceHost` hiện chưa gọi đường launch worker; `WindowsJobSession` launch path đang tồn tại nhưng chưa được nối vào service runtime.
- Named pipe trong `WindowsReleaseSignerBrokerClient` thuộc Release Signer Broker riêng, không phải Lottery Capture broker; không tái sử dụng nhầm giao thức đó.

### Quyết định tạm thời cho local/dev

- Vì hiện chưa có upstream service gọi qua named pipe, chọn **Node entrypoint/local CLI trực tiếp** làm caller tạm thời để kiểm tra trước; chưa tạo thêm named-pipe server/DACL, command-center bridge hoặc service/account mới.
- Bước preflight local/dev đã được chuẩn bị trong phiên chat nhưng **chưa có output thực thi từ M1** tại thời điểm ghi checkpoint này. Vì vậy chưa được đánh dấu build/health PASS.
- Khi chạy, preflight phải dùng bundle output riêng và Data Root mới, biệt lập dưới `%LOCALAPPDATA%\MysticOS\lottery-capture-local-dev\...`; không trỏ vào Data Root hiện hữu. Host health bootstrap mở các SQLite store và khởi tạo schema trên root đó, nên không coi bước health là thao tác hoàn toàn read-only. Health không thực hiện capture request.
- Sau khi chạy, chỉ chấp nhận kết quả có đủ marker `LOCAL_DEV_WORKER_BUILD=PASS`, `LOCAL_DEV_COORDINATOR_OPEN=PASS`, `LOCAL_DEV_HEALTH=PASS`, `LOCAL_DEV_ACTIVE_LEASES=0`. Nếu thiếu hoặc lỗi, dừng tại preflight và đối chiếu log thực tế; không tự chuyển sang capture.

### Điều kiện trước khi thử capture

- Không tạo request/publisher/source identity giả. Lottery capture chỉ chạy khi có request và source/manifest facts hợp lệ, được xác định từ dữ liệu đã phê duyệt.
- XOSOMB capture còn cần authorization hợp lệ cùng permission evidence/registry/evidence records khớp; không dùng dữ liệu synthetic thay cho authorization production.
- Chưa chạy `lottery.capture` hoặc `xosomb.capture`; chưa có live capture evidence.
- Không start `MysticOSSupervisor` cho production test. Không provision `MysticLotteryWorker`, batch logon right, LSA secret, worker filesystem/Data Root ACL; không cấp thêm Supervisor privilege. Không thay đổi hoặc xóa dữ liệu M1.

### Việc tiếp theo khi trở lại M1

1. Fetch lại HEAD và source/config mới nhất từ `main`; không mặc định SHA trong handoff vẫn là HEAD.
2. Tiếp tục bằng PowerShell preflight local/dev đã được cung cấp ở cuối phiên chat. Nếu không còn block đó, dựng lại từ source hiện tại rồi mới chạy; không dùng bundle/config cũ không được xác minh.
3. Gửi lại các marker local/dev cùng lỗi liên quan (nếu có). Chỉ sau khi build + health PASS mới chuẩn bị request capture đầu tiên từ source facts/authorization thực tế.
4. Sau local/dev proof, quay lại production broker: manifest inventory + independent trust anchor, named-pipe admission/client identity và stdio relay vẫn là các hạng mục riêng, chưa được chấp nhận.

### Trạng thái chốt tại điểm nghỉ

- Node composition source: PRESENT.
- Node CLI JSONL entrypoint: PRESENT.
- Source-level caller audit: COMPLETE; no production caller identified.
- Local/dev build + isolated health: PASS — worker typecheck/build PASS; coordinator open PASS; JSONL health PASS; active leases 0 (M1 output supplied 2026-12-26).
- Lottery/XOSOMB capture: NOT RUN.
- Worker identity provisioning and ACL: NOT PROVISIONED.
- Production trust anchor + signed deployment manifest integration: NOT ACCEPTED. P1-A2 contract schema v1 approved and committed; dedicated Ed25519 key decision accepted, but no key provisioned or manifest signed. M1 fingerprints observed for Node v24.18.0 and worker.mjs; production config/trust files not found in searched standard roots.
- Native named-pipe broker integration: NOT IMPLEMENTED / NOT ACCEPTED.
- **P1-A2: OPEN — NOT PASS — PRODUCTION BLOCKED.**

**Resume phrase:** "Tiếp tục MysticOS LotteryEvidenceCapture P1-A2 trên M1 từ handoff 2026-12-26. Source audit trên main xác nhận Node composition + JSONL CLI entrypoint đã có, nhưng chưa có production caller; chọn Node local CLI làm caller tạm cho local/dev. Việc kế tiếp là chạy preflight bằng bundle riêng và Data Root mới trong %LOCALAPPDATA%, rồi đối chiếu bốn marker LOCAL_DEV. Health bootstrap tạo schema SQLite trong root thử nghiệm nhưng không chạy capture. Chưa chạy lottery.capture/xosomb.capture; không giả lập source identity hoặc XOSOMB authorization. Không start Supervisor service, không provision worker account/secret/right/ACL, không sửa Data Root. Giữ P1-A2 OPEN — NOT PASS — PRODUCTION BLOCKED."


## Tạm nghỉ / Handoff — 2026-12-26 — LotteryEvidenceCapture P1-A2 (M1) — Windows trust ACL validator

### Repository checkpoint

- Repository: `nguyenhothanhtuan19101978-creator/MysticOS`; branch: `main`.
- HEAD trước lần cập nhật handoff này: `edf9e07b8da53a478f6dc16c1f4bbaa291cdb486` (`Correct Supervisor service account SID lookup`).
- Handoff được cập nhật trực tiếp trên `main`; không tạo branch/PR.
- Chỉ có thay đổi tài liệu trong checkpoint này; không có build, cài đặt, chạy service, capture hoặc thay đổi ACL/identity/provisioning trên M1 được xác nhận trong lượt cập nhật.

### Trust loader và ACL policy — source đã có trên main

- Fixed trust paths đã được chốt:
  - `C:\\ProgramData\\MysticOS\\LotteryEvidenceCapture\\Trust\\deployment-manifest.json`
  - `C:\\ProgramData\\MysticOS\\LotteryEvidenceCapture\\Trust\\deployment-attestation.json`
  - `C:\\ProgramData\\MysticOS\\LotteryEvidenceCapture\\Trust\\ed25519-keyring.json`
- `WindowsDeploymentTrustLoader.cs` tích hợp kiểm tra trust directory/file ACL cùng reparse-point checks, bounded read-only file reads, strict UTF-8, manifest schema/hash validation và detached Ed25519 attestation verification. ServiceMain gọi loader fail-closed trước token preflight/acquisition và trước khi service chuyển sang RUNNING.
- ACL validator mới: `WindowsTrustAclPolicy.cs`; loader gọi `ValidateDirectory(TrustDirectory)` và `ValidateFile(path)`.
- Policy đã được người dùng duyệt cho validator: owner chỉ SYSTEM hoặc BUILTIN\\Administrators; DACL protected, không inheritance; đúng ba explicit allow ACE: SYSTEM FullControl, BUILTIN\\Administrators FullControl, Supervisor service SID ReadAndExecute trên directory và Read trên file; từ chối deny/inherited/unknown/duplicate ACE, rights hoặc principal ngoài policy.
- Validator chỉ đọc/kiểm tra ACL, không provision và không sửa ACL. Việc duyệt policy cho code validator KHÔNG phải chấp thuận thay đổi ACL thực tế trên M1.
- Các commit liên quan trên `main`: ACL validator `979e29a0`; smoke entrypoint `011db464`; contract `d3dfe846`; service loader ACL integration `db464e61`; SID literal correction `edf9e07b`; ACL smoke additions `096a7252`. Fetch lại `main` trước khi sửa tiếp.

### Kết quả M1 mới nhất — build PASS, ACL smoke CHƯA CHẠY

Người vận hành cung cấp log cho lệnh dự kiến:

```text
Build succeeded.
0 Warning(s)
0 Error(s)
Usage: MysticOS.WindowsSupervisor.exe --windows-job-smoke
```

- Release build đã PASS (0 warning, 0 error).
- Lệnh gọi `--windows-trust-acl-smoke` không được dispatch; chương trình in Usage chỉ nhận `--windows-job-smoke`. Vì vậy không có marker smoke ACL nào được chứng minh PASS.
- Khả năng cần xử lý: local source/binary chưa đồng bộ với commit có nhánh `--windows-trust-acl-smoke`, hoặc lệnh được gọi trên binary cũ. Chưa kết luận nguyên nhân; cần đồng bộ an toàn rồi build lại đúng project trước khi chạy smoke.
- Trong lần chạy đó PowerShell tương tác bị đóng sau khi khối lệnh chứa `exit` được dùng để dừng khi lỗi. Đây là lỗi hướng dẫn thao tác của trợ lý. Không dùng `exit` trong các lệnh PowerShell tương tác tiếp theo; dùng kiểm soát luồng không đóng phiên (ví dụ `if ($LASTEXITCODE -ne 0) { return }` trong script/function phù hợp), và chia bước nếu cần để giữ phiên. Không yêu cầu người vận hành chạy lại các gate đã PASS.
- Chưa có bằng chứng thực tế về ACL của trust directory hoặc ba trust files trên M1; chưa provision trust files/keyring/manifest; chưa chạy service hoặc live capture.

### Việc tiếp theo khi tiếp tục

1. Fetch HEAD và source hiện tại trên GitHub `main`; xác nhận `Program.cs` có đúng switch `--windows-trust-acl-smoke` và project source hiện tại chứa `WindowsTrustAclPolicy.cs`.
2. Trên M1, đồng bộ fast-forward chỉ khi working tree cho phép; nếu pull bị từ chối do local changes thì dừng, không stash/reset/clean/ghi đè.
3. Build Release từ đúng thư mục project. Chỉ sau build PASS mới gọi smoke bằng đúng DLL mới build và thu đủ marker: directory positive, file positive, missing-principal rejection, inheritance rejection.
4. Smoke dùng security descriptors tổng hợp; kể cả khi PASS cũng chỉ chứng minh validator logic, không chứng minh ACL thực tế của trust store.
5. Không thay đổi ACL thực tế, không provision trust files/keyring/manifest, không start service, không tạo worker account/secret/right, không chạy capture nếu chưa có chấp thuận riêng.

### Trạng thái chốt tại điểm nghỉ

- .NET 8 SDK x64: `8.0.428` — đã cài và xác minh PASS từ checkpoint trước.
- Native Release build: PASS theo log mới nhất (0 warning, 0 error).
- Windows trust ACL smoke: NOT RUN / NOT VERIFIED (Usage output; không có marker PASS).
- ACL validator source + ServiceMain trust-loader integration: PRESENT trên `main`; cần đồng bộ local M1 và xác minh smoke.
- Trust directory/files actual ACL: NOT VERIFIED; không có ACL provisioning được chấp thuận trong checkpoint này.
- Production trust files/keyring/manifest: NOT PROVISIONED.
- Service start/live capture: NOT RUN / NOT AUTHORIZED trong checkpoint này.
- **P1-A2: OPEN — NOT PASS — PRODUCTION BLOCKED.**

**Resume phrase:** "Tiếp tục MysticOS LotteryEvidenceCapture P1-A2 từ handoff 2026-12-26 — Windows trust ACL validator. Fetch main mới nhất; kiểm tra Program.cs switch --windows-trust-acl-smoke và WindowsTrustAclPolicy.cs; đồng bộ M1 fast-forward chỉ khi an toàn, build Release rồi chạy smoke đúng DLL mới. Build trước đã PASS nhưng smoke chưa chạy (chương trình in Usage --windows-job-smoke). PowerShell bị đóng do lệnh exit; tuyệt đối không dùng exit trong phiên tương tác. Smoke PASS nếu có đủ bốn marker chỉ xác nhận descriptor tổng hợp, không phải ACL thật. Không sửa ACL thực tế, không provision trust files/account/secret/right, không start service/capture. Giữ P1-A2 OPEN — NOT PASS — PRODUCTION BLOCKED."


## Tạm nghỉ / Handoff — 2026-12-27 — MysticOS & Mystic Number Lab

### Repository checkpoint

- Repository: `nguyenhothanhtuan19101978-creator/MysticOS`; branch: `main`.
- HEAD đã xác minh: `0b9dbf1b9f0372fffa7229bcb0c1fba12c1eb88e` — `Integrate independent ensemble diagnostics`.
- Không tạo branch/PR; không chạy GitHub Actions CI.
- Commit trên chỉ thay đổi:
  - `ui/command-center/src/features/mystic-number-lab/components/MysticNumberLabEnsemblePanel.tsx`
  - `ui/command-center/src/features/mystic-number-lab/components/MysticNumberLabEnsemblePanel.test.tsx`
- Gate thực tế do người vận hành cung cấp: Prettier PASS, ESLint PASS, TypeScript PASS, Vitest PASS (3 files / 15 tests). Push `origin main` PASS.
- Hai file local-only `MysticNumberLabIndependentDiagnostics.tsx` và `.test.tsx` không nằm trong commit; không xóa hoặc tự ý stage chúng.

### MysticOS — đánh giá kiến trúc và vận hành

- Định hướng kiến trúc/governance được đánh giá tích cực: subsystem boundaries, contracts, evidence/provenance, fail-closed và phân biệt mức xác minh.
- Rủi ro chính hiện tại là integration/operational debt: mã nguồn và unit tests của từng subsystem không tự chứng minh end-to-end production readiness.
- Ưu tiên chiến lược: hoàn thiện một vertical slice có thể chạy, kiểm toán và phục hồi: source evidence → validation → authorization → execution → audit → recovery.
- Đánh giá định tính trong phiên trao đổi: kiến trúc/nền tảng khoảng 7.5/10; production readiness khoảng 3.5/10. Đây là nhận định tư vấn, không phải benchmark hay chứng nhận.

### Mystic Number Lab — đánh giá nghiên cứu

- P3 cung cấp measurement/structural analysis; P4 hướng tới falsification, null/surrogate testing, multiplicity, chronological walk-forward, stability và conformal validation; P5 cung cấp execution/provenance/persistence contracts.
- Điểm mạnh: tách descriptive measurement khỏi statistical validation; có preregistration, leakage controls, provenance/hash và lưu cả negative/blocked/inconclusive outcomes.
- Các khoảng trống đã thấy trong tài liệu/source:
  1. Production adapter implementations/registry và application-owned workflow chưa được thiết lập đầy đủ.
  2. Consensus dataset cần được bind với catalogue issuer/station và source evidence chính thức; không dùng fixtures làm dữ liệu production.  3. Forecast-specific evaluation cần proper scoring rules (ví dụ multiclass log-loss/Brier score khi phù hợp), calibration, baseline comparison và chronological untouched holdout.
  4. Research Workbench authorization cần protocol approval được xác thực và source-bound execution thực sự; UI readiness/caller boolean không phải authorization.
  5. Chưa có bằng chứng ngoài mẫu đủ để kết luận Mystic Number Lab có predictive edge thực tế.
- Đánh giá định tính: thiết kế nghiên cứu/thống kê khoảng 8/10; mức trưởng thành dự báo thực tế khoảng 4/10. Đây là nhận định tư vấn, không phải kết quả benchmark.
- Các trạng thái `no_edge_detected`, `inconclusive`, `insufficient_sample`, `blocked` phải được giữ hợp lệ; không ép mọi lần chạy thành dự báo.

### Ensemble diagnostics — quyết định đã chốt

- Conformal Prediction và Cross-Station Lag Correlation đã được tích hợp thành diagnostic channels trong Ensemble UI.
- Conformal: confidence 80%/90%; fail-closed nếu không có LIVE snapshot/đầu vào hợp lệ; không tuyên bố formal coverage guarantee nếu exchangeability chưa được bảo đảm.
- Cross-Station Lag Correlation: hiển thị correlation theo lag; trả `insufficient_sample` khi không đủ mẫu; tương quan không chứng minh nhân quả.
- Cả hai tiếp tục là research/diagnostic-only; không kết nối forecast release pipeline.
- Không sửa `Uniform Reference v1`.

### Thứ tự ưu tiên tiếp theo

1. Hoàn thiện production adapter binding và application-owned research workflow theo `research/PRODUCTION_ADAPTER_BINDING.md`; không nâng test adapters thành production adapters.
2. Chốt nguồn consensus/evidence và identity của issuer/station trước khi chạy production research.
3. Thiết lập benchmark dự báo preregistered, chronological và leakage-safe; lưu baseline, proper scores, calibration, sample counts và toàn bộ kết quả âm tính/blocked.
4. Chỉ đánh giá forecast release sau khi có out-of-sample evidence và explicit human approval; không tự động promote.
5. Với MysticOS, ưu tiên hoàn thiện vertical slice production và nghiệm thu runtime/security boundary trước khi mở rộng subsystem mới.

### Phân tách trạng thái không được nhập nhằng

- Mystic Number Lab research design: PRESENT; một số modules/contracts đã có và focused tests đã PASS.
- Mystic Number Lab production adapter/workflow: OPEN.
- Predictive edge: NOT ESTABLISHED.
- Ensemble diagnostic integration commit: PASS (commit và 4 gates đã xác nhận).
- LotteryEvidenceCapture P1-A2: tiếp tục giữ nguyên trạng thái theo handoff 2026-12-26 — `OPEN — NOT PASS — PRODUCTION BLOCKED`. Không suy diễn việc cập nhật Mystic Number Lab làm thay đổi trạng thái P1-A2.
- Không thay đổi ACL/identity/secret, không start service, không chạy live capture trong checkpoint này.

**Resume phrase:** "Tiếp tục MysticOS từ handoff 2026-12-27. HEAD main tại thời điểm checkpoint: 0b9dbf1b9f0372fffa7229bcb0c1fba12c1eb88e. Ensemble diagnostics đã tích hợp; Prettier/ESLint/TypeScript/Vitest 15/15 PASS và push PASS. Ưu tiên tiếp theo của Mystic Number Lab là production adapter binding, consensus/source evidence và benchmark dự báo chronological/preregistered; chưa có predictive edge được chứng minh. Conformal/Cross-Station chỉ là research diagnostics, không nối forecast release; không sửa Uniform Reference v1. LotteryEvidenceCapture P1-A2 vẫn OPEN — NOT PASS — PRODUCTION BLOCKED theo handoff 2026-12-26. Làm trực tiếp trên main, bảo toàn file/stash/dữ liệu hiện có, không chạy GitHub Actions CI."


## P1-A2 continuation checkpoint — 2026-12-27 (supersedes older P1-A2 status above)

Latest main HEAD at checkpoint: `cc7ca6d8e42dec759a9fea22da01b8e7d8a52e8f`.

### M1 evidence received after the 2026-12-26 checkpoint

- Native Supervisor Release build succeeded with 0 warnings and 0 errors.
- Publication smoke passed: pre-provisioned 256 shards, staging DACL, hash/key, no-overwrite, collision verification, final object DACL and handle rename.
- ID-07 source/API smoke passed: zero-right LSA Policy handle and Local LSA secret API surface.
- These are targeted source/build smokes only; they do not establish production account provisioning, actual LSA secret access, effective filesystem access or broker E2E acceptance.

### Current Worker identity decisions

- **ID-01:** dedicated local standard Worker account `MysticLotteryWorker`, distinct from `NT SERVICE\\MysticOSSupervisor`; no AD/domain or gMSA. Account and SID remain unprovisioned.
- **ID-02:** Worker is a local standard user, its only ordinary local group membership is BUILTIN\\Users, not Administrators; no local interactive/console or Remote Desktop logon.
- **ID-03:** Worker and Supervisor identities remain separate. Worker may Modify only `control`, `state`, `audit`, and Read & Execute `objects`; it cannot read Supervisor journal, Trust/deployment signing-key material or control the service. Supervisor has no SQLite-zone access.
- **ID-04:** approved broker control client is the exact `NT SERVICE\\MysticOSSupervisor` SID using same-process named-pipe loopback. Worker is the sole client identity for the separate publication pipe. No broad group allowlist. Publication endpoint source exists; control pipe and broker integration remain incomplete.
- **ID-05:** `LogonUserW(LOGON32_LOGON_BATCH)`, no profile load; assign `SeBatchLogonRight` directly to Worker SID and deny local interactive/RDP logon with `SeDenyInteractiveLogonRight` and `SeDenyRemoteInteractiveLogonRight`. These local user-right assignments have not been provisioned/read back on M1.
- **ID-06:** restricted primary token; exact ordinary group set Everyone, Batch, Authenticated Users, Local account and BUILTIN\\Users plus one dynamic logon SID; exact restricting SID set Worker SID + BUILTIN\\Users; only privilege `SeChangeNotifyPrivilege`; Medium integrity `S-1-16-8192`. Source now enforces exact sets/counts and provides `--windows-worker-token-policy-smoke`. This new smoke has not yet been run on M1.
- **ID-07:** Local LSA secret `L$MysticOSLotteryCaptureWorkerCredential`; `LsaOpenSecret(SECRET_QUERY_VALUE)` + `LsaQuerySecret`, Policy handle requests zero rights. Secret object DACL target: SYSTEM/Administrators Full Control, exact Supervisor SID SECRET_QUERY_VALUE, Worker no access. Actual secret value/DACL are not provisioned.

### Latest source commits

- `e9c9ef02014dc5fa248d2ced8740d84adb6167eb`: use LSA Local secret query API.
- `3e10e33a445012a0e8044fe11d7bb69a501e4bbe`: correct ID-07 contract and non-mutating API smoke scope.
- `0e9ca9b1a9744414e40e43ce2721c7bbe1f01d45`, `216b52e1fe64b43d1d82baec5d29b727921bc481`, `0a72e64ae48c600d2d75582b094a7dbd990ea896`: add and harden LSA API surface smoke.
- `007ff82d87b6b44ac1f8c43337b4d14fcc9d556c`, `1ce1dbfed6d01564177069d7cb1503f4b908bbb0`, `eb0e26adf813b70abb3cbe1951be1c084e14f558`, `cc7ca6d8e42dec759a9fea22da01b8e7d8a52e8f`: enforce exact Worker token group/restricting-SID/privilege/integrity policy and expose policy smoke.
- `7cbae80260414e84debbcec2c645636c6b91d698`: record ID-02 through ID-06 policy register in the production broker contract.

### Remaining gates / authorization boundary

- Pull latest `main`, build Release and run only `--windows-worker-token-policy-smoke`; this validates the synthetic allow/reject rules, not a real Worker token.
- Worker account, SID, group membership, batch/deny user rights, LSA Local secret value and secret DACL, worker filesystem DACLs, Data Root inherited ACE remediation, trust material, service orchestration and broker E2E remain separate unprovisioned or incomplete steps.
- Do not create the account, assign rights, create/write the LSA secret, mutate ACLs, start the publication/control pipes or run live capture without separate explicit authorization and an M1 evidence plan.
- P1-A2 remains **OPEN — NOT PASS — PRODUCTION BLOCKED**.


## P1-A2 continuation — ID-06 smoke failure and P/Invoke correction — 2026-12-27

- M1 confirmed Release build: 0 warnings, 0 errors.
- M1 ran `--windows-worker-token-policy-smoke`; it failed before policy assertions with `Win32Exception: Worker token policy smoke could not resolve required privilege LUIDs.`
- Source inspection found `LookupPrivilegeValueW` declared without `CharSet.Unicode`. C# DllImport defaults to ANSI marshaling, while the Windows API takes `LPCWSTR`. This was a native string-marshaling defect, not evidence that any approved privilege was absent.
- Fix committed directly to main: `c77ff2a5cbad1811124f656d33b935d03a9306f8` (`Fix Unicode binding for worker privilege LUID lookup`).
- The P/Invoke now declares `CharSet.Unicode`, `ExactSpelling = true`, and `SetLastError = true`. All privilege-name-to-LUID lookups use a single helper that includes the specific privilege name in failures.
- GitHub main source was refetched and confirms the fix. No M1 rerun has yet been reported; do not mark ID-06 smoke PASS.
- Next M1 action: pull latest main, Release build, rerun only `--windows-worker-token-policy-smoke`. Preserve the exact output.
- No policy widening, account creation, logon-right assignment, LSA secret operation or ACL mutation was performed. P1-A2 remains **OPEN — NOT PASS — PRODUCTION BLOCKED**.


## P1-A2 continuation — 2026-12-27 — Worker smoke gates and M1 Data Root audit

### M1 evidence received

- Worker token policy smoke rerun after Unicode LUID lookup correction: Release build succeeded with 0 warnings and 0 errors; group allowlist, exact restricting SIDs, privilege allowlist and Medium integrity all PASS.
- Worker environment smoke: allowlist, publication-pipe variable, command-pipe variable, no inherited environment values and Unicode double-null block all PASS.
- Worker launch preflight smoke: `SeImpersonatePrivilege` enabled, missing and disabled cases all correctly classified; all PASS.
- These are source/policy/environment smokes. They do not prove a provisioned Worker account, actual Local LSA secret access or a production child process launch.

### Latest read-only M1 Data Root audit

Owner-supplied output reports:
- `C:\ProgramData\MysticOS\LotteryEvidenceCapture` exists, owner `BUILTIN\Administrators`, unprotected DACL, no reparse point, five ACEs.
- Inherited ACEs include `CREATOR OWNER` (mask `268435456`), `BUILTIN\Users: ReadAndExecute, Synchronize`, and `BUILTIN\Users: Write`.
- `control`, `state`, `audit`, `objects`, `objects\sha256`, and `Trust` are absent.
- Object shards are `0/256`; local Worker account `MysticLotteryWorker` is absent.

This latest observation supersedes earlier contract/handoff text that stated the four child zones existed. The audit is read-only and did not mutate ACLs or create resources. The inherited Users Write ACE remains a hard blocker because the approved Worker token includes BUILTIN\Users; do not create the zones, provision the account, assign batch-logon rights, create the Local LSA secret, or start either pipe until the root DACL is remediated under separate explicit authorization and effective access is verified. Trust absence separately blocks service startup because trust loading fails closed.

### Current disposition

- Completed source/build/smoke slices: publication pipeline smoke, ID-07 LSA API surface, ID-06 synthetic token-policy validation, Worker environment allowlist and Worker launch preflight.
- Native broker service lifecycle remains unintegrated: the service host still does not reserve/start the publication pipe, launch the approved Node bundle under the restricted token, connect the JSON-lines command pipe, or relay commands.
- P1-A2 remains **OPEN — NOT PASS — PRODUCTION BLOCKED**. No ACL, directory, account, logon right, LSA secret, signing key or live capture was changed/provisioned by this checkpoint.

## P1-A2 audit correction — retained Data subtree — 2026-12-27

The follow-up inventory refined the previous Data Root result: root has exactly one top-level item, the directory `Data`; subtree count is 5 directories and 0 files. The five directory names and their per-directory DACL/reparse status have not yet been captured. Treat `Data` as retained existing structure; do not delete, rename, move, or repurpose it during P1-A2 remediation. The intended broker zones (`control`, `state`, `audit`, `objects`, `objects\sha256`) and `Trust` remain absent; provisioned shards remain 0/256; Worker local account remains absent.

The top-level Data Root DACL is still unprotected and inherits `BUILTIN\Users: Write`. No ACL or directory mutation is authorized by this audit. Next evidence step is a read-only inventory of the five directories and their ACL/reparse attributes.

## P1-A2 topology correction — zones under Data — 2026-12-27

New owner-supplied M1 audit supersedes the prior statement that all four child zones were absent. The outer `C:\ProgramData\MysticOS\LotteryEvidenceCapture` contains only `Data`; that `Data` directory contains exactly `audit`, `control`, `objects`, and `state` (4 directories total, 0 files). Each of the five directories has the same unprotected, canonical five inherited ACEs: SYSTEM FullControl, Administrators FullControl, CREATOR OWNER InheritOnly mask 268435456, Users ReadAndExecute and Users Write. Owner is Administrators; no reparse points observed.

`Data\\objects\\sha256` and all 256 shards are absent; fixed Trust directory absent; Worker account absent. The path `...\\LotteryEvidenceCapture\\Data` is structurally consistent with the code's configurable `dataRoot` plus relative zone paths, but no approved absolute production config/manifest selects it. Preserve the entire `Data` subtree; do not rename, move, delete or repurpose it. Users Write remains a hard blocker because the Worker token contains BUILTIN\\Users. No ACL or filesystem change authorized/performed.

## P1-A2 owner confirmation — official Data Root selected — 2026-12-27

The owner explicitly confirmed `C:\ProgramData\MysticOS\LotteryEvidenceCapture\Data` as the official absolute Data Root for P1-A2. Existing child zones `audit`, `control`, `objects`, and `state` are retained in place. No rename, move, delete or repurposing is permitted.

The fixed Trust directory remains `C:\ProgramData\MysticOS\LotteryEvidenceCapture\Trust`, outside Data Root, and is absent. Data Root and all four zones still inherit the unprotected five-ACE DACL including `BUILTIN\Users: Write`. This path confirmation does not authorize ACL remediation. No DACL, account, user right, secret, directory or pipe was changed/created. Effective-access verification remains mandatory before Worker provisioning or pipe startup.

## P1-A2 baseline DACL remediation — M1 executed — 2026-12-27

Owner authorized and executed baseline DACL remediation on exactly five existing directories under the approved Data Root: `Data`, `Data\\audit`, `Data\\control`, `Data\\objects`, and `Data\\state`.

Owner-supplied output confirms `DACL_PROTECTED_VERIFIED` for all five targets; `PARENT_DACL_UNCHANGED=PASS`; `DATA_FILES_PRESERVED=PASS`; `BROAD_USERS_ACE_REMOVED_FROM_TARGETS=PASS`; `WORKER_ACES=PENDING_WORKER_SID`; `P1_A2_DACL_BASELINE_REMEDIATION=PASS`; PowerShell session retained.

No Data Root files existed or were removed. No directories were created/moved/renamed/deleted. No DACL at `C:\\ProgramData` or the outer `LotteryEvidenceCapture` parent was changed.

Scope/limitations: Worker ACEs remain absent pending provisioning/resolution of the local Worker SID. Exact access-mask readback and effective-access/AccessCheck tests under actual Worker and Supervisor tokens remain mandatory. Do not provision Worker credentials, LSA secret, batch logon right or start publication/control pipes yet. Trust directory and deployment trust files remain absent. P1-A2 remains **OPEN — NOT PASS — PRODUCTION BLOCKED**.

## P1-A2 exact baseline DACL readback — 2026-12-27

After baseline remediation, owner supplied a separate read-only exact descriptor verification:

- `EXACT_DACL_VERIFIED=Data`, `audit`, `control`, `state`, `objects`.
- `P1_A2_BASELINE_DACL_EXACT_READBACK=PASS`.
- PowerShell session retained.

The verifier checked exact access masks and flags in addition to protected DACL, canonical order, owner, ACE counts, explicit Allow-only entries, no inheritance and allowed SID set. This closes exact baseline DACL descriptor readback on all five targets.

Still outstanding: Windows AccessCheck/effective-access tests under the actual Worker and Supervisor tokens; Worker SID ACEs; `objects\\sha256` and 256 shards; Trust; account/user rights/LSA secret; native broker integration and E2E. No account, right, secret, directory, pipe or live capture was provisioned by this step. P1-A2 remains **OPEN — NOT PASS — PRODUCTION BLOCKED**.

## P1-A2 M1 execution checkpoint — 2026-12-27 (supersedes earlier provisioning status)

This checkpoint records later owner-supplied execution evidence. Earlier sections above are historical snapshots and must not be used as the current M1 provisioning state where they conflict with this section.

### Worker identity and logon policy — PASS

- Local standard account: `MysticLotteryWorker`.
- Actual M1 SID: `S-1-5-21-3186558592-541748550-4220945294-1008`.
- Membership: `BUILTIN\Users` only; not Administrators.
- `SeBatchLogonRight`: assigned and read back.
- `SeDenyInteractiveLogonRight` and `SeDenyRemoteInteractiveLogonRight`: assigned and read back.
- `SeServiceLogonRight`: not assigned.
- LSA private secret `L$MysticOSLotteryCaptureWorkerCredential`: not created. The password remains in the operator's password manager and is not recorded here.
- Owner-supplied marker: `P1_A2_ID02_ID05_PROVISIONING=PASS`.

### Data Root DACL and effective Worker access — PASS

Official Data Root remains `C:\ProgramData\MysticOS\LotteryEvidenceCapture\Data`. The five existing directories retain protected DACLs and Administrators ownership. Parent `C:\ProgramData` and outer `LotteryEvidenceCapture` DACLs were not changed.

Worker ACEs were applied only to:
- `Data\audit`: Worker Modify.
- `Data\control`: Worker Modify.
- `Data\state`: Worker Modify.
- `Data\objects`: Worker Read & Execute.

No Worker ACE exists on the Data Root itself. SYSTEM and Administrators Full Control ACEs remain. The existing Supervisor restricted directory ACE on `objects` remains. No ACL change was made to `objects\sha256` or shard directories; those paths remain unprovisioned.

Owner-supplied exact readback confirms protected DACLs and the expected explicit ACEs on all five directories. A real batch-logon Worker token impersonation test reports:
- create/write/rename/delete in audit/control/state: PASS;
- list objects: PASS;
- write objects denied: PASS;
- list/write Data Root denied: PASS.
Marker: `P1_A2_ID04_WORKER_EFFECTIVE_ACCESS=PASS`.

This test did not verify reading bytes from an existing object file because no object files/shards exist. It also did not establish the actual Supervisor service token or its effective access.

### Remaining production blockers

- `MysticOSSupervisor` is not installed; no actual Supervisor service process/token is available.
- LSA Worker credential secret is absent.
- Fixed Trust directory, independent public keyring, signed manifest and attestation are absent/unprovisioned.
- `objects\sha256` and 256 shards are absent; no publication-tree DACL acceptance exists.
- Native publication and command pipe components are not integrated into the service lifecycle.
- Dedicated Supervisor control pipe is not implemented.
- Node process launch, JSONL relay, ready-frame validation, graceful stop/drain and end-to-end broker tests are not integrated/accepted.
- No live capture has been authorized or run.

Do not repeat Worker account provisioning, logon-right assignment, Worker ACE remediation or the effective-access test without a specific new failure. Do not request or record the Worker password. Preserve the current Data Root and all existing directories.

**Disposition:** Worker identity, selected logon rights, four scoped Worker ACEs and tested effective Worker access are PASS. Native service/broker, Trust provisioning, LSA secret, object publication tree and production E2E remain OPEN. P1-A2 remains **OPEN — NOT PASS — PRODUCTION BLOCKED**.


## P1-A2 control-pipe source slice — 2026-12-27

Added on `main`:
- `windows-supervisor/WindowsSupervisorControlPipeServer.cs`: one-use, random-name, versioned Supervisor control pipe endpoint. It derives the canonical service SID from the existing shared service-SID helper, requires the host process user SID to equal `NT SERVICE\MysticOSSupervisor`, applies a protected DACL with only that exact service SID, opens one same-process client connection, and verifies the connecting PID and impersonated user SID before returning the duplex connection.
- `Program.cs`: adds `--windows-supervisor-control-pipe-smoke`, which checks the canonical service SID and exact protected pipe DACL descriptor.
- `WindowsTrustAclPolicy.CreateServiceSid` is now internal so control-pipe policy reuses the canonical derivation rather than duplicating it.

This is an isolated endpoint primitive only. It is not wired into `WindowsSupervisorServiceHost`; it does not yet parse/dispatch JSONL control frames, relay Node streams, start the Worker command/publication endpoints, launch Node, or implement readiness/drain/stop. The smoke has not yet been run on M1. Descriptor smoke is not evidence of a successful same-process connection under the actual service token. No service, account, credential, ACL or runtime state was changed by this source commit.

P1-A2 remains **OPEN — NOT PASS — PRODUCTION BLOCKED**.


## P1-A2 control-pipe descriptor smoke — M1 — 2026-12-27

Operator supplied M1 output after fast-forward to commit `d86ec3040c440c1406d75a6dd463e394f50ffd28`:

- Release build: **PASS**, 0 warnings, 0 errors.
- `SUPERVISOR_CONTROL_PIPE_SERVICE_SID=PASS`.
- `SUPERVISOR_CONTROL_PIPE_PROTECTED_DACL=PASS`.
- `SUPERVISOR_CONTROL_PIPE_EXACT_PRINCIPAL=PASS`.
- `SUPERVISOR_CONTROL_PIPE_NO_BROAD_ALLOWLIST=PASS`.
- `P1_A2_CONTROL_PIPE_SECURITY_SMOKE=PASS`.
- PowerShell session retained.

The smoke initially rejected the descriptor because `PipeAccessRule` adds `Synchronize` to an Allow ACE. Commit `d86ec3040c440c1406d75a6dd463e394f50ffd28` corrects the exact expected mask to `PipeAccessRights.ReadWrite | PipeAccessRights.Synchronize`. It still requires exactly one explicit Allow ACE, exact Supervisor service SID, no inheritance, and no additional access bits. The corrected source was fetched back from `main` before the M1 run.

**Evidence boundary:** this is a source build plus local security-descriptor smoke. It does not instantiate the pipe under the actual Supervisor service token, perform the same-process live handshake, verify client PID/token at runtime, or demonstrate integration into `WindowsSupervisorServiceHost.ServiceMain`. The Supervisor service remains uninstalled/unstarted on M1. The control-pipe class is not yet called by ServiceMain; JSONL dispatch, Node launch/stdio relay, readiness admission and graceful drain remain unimplemented. The publication and Worker command pipes also remain separate and unwired.

**Next engineering constraint:** before wiring the control channel into ServiceMain, close the protocol/lifecycle ownership detail: the contract requires a service-SID-only server and same-process client, while the Node worker runs under the distinct Worker SID and communicates via inherited stdio / its separate WorkerCommand pipe. Do not let Node connect to the service-only control endpoint, broaden its DACL, or merge control, WorkerCommand and publication protocols. Define the exact in-process role of the control stream and how existing health/capture JSONL requests enter and leave it, then implement the caller/dispatcher and tests.

P1-A2 remains **OPEN — NOT PASS — PRODUCTION BLOCKED**. No service, LSA secret, Trust material, object shards or live capture were provisioned by this smoke.



## P1-A2 control protocol validator smoke — M1 — 2026-12-27

Operator supplied the M1 result after fast-forward to source commit `03cb8a07ca95c2d65dfd1bbc2e4229b6e16a40cd`:

- Release build: **PASS**, 0 warnings, 0 errors.
- `SUPERVISOR_CONTROL_PROTOCOL_REQUEST_SHAPES=PASS`.
- `SUPERVISOR_CONTROL_PROTOCOL_REJECTIONS=PASS`.
- `SUPERVISOR_CONTROL_PROTOCOL_READY_VALIDATION=PASS`.
- `SUPERVISOR_CONTROL_PROTOCOL_RESPONSE_CORRELATION=PASS`.
- `SUPERVISOR_CONTROL_PROTOCOL_JSONL_BOUNDS=PASS`.
- `SUPERVISOR_CONTROL_PROTOCOL_SESSION_LIMITS=PASS`.
- Marker: `P1_A2_CONTROL_PROTOCOL_BUILD_AND_SMOKE=PASS`.
- PowerShell session retained.

This executes the native protocol's synthetic validator/framing/session smoke. It does **not** call `RunRelayAsync`, create a live control pipe pair, connect the WorkerCommand server, launch Node, consume a real Node ready frame, exercise request/response streaming across the two transports, or test EOF/STOP drain.

The relay and protocol source are present on `main`, but the service lifecycle still does not invoke them. The ready-frame digest and schema expectations still need an independently trusted source: the current signed deployment manifest pins Node, bundle and config hashes but does not pin coordinator schema version or participant-manifest digest. The standard-handle/diagnostic disposition and pre-WorkerCommand startup failure path are also unresolved.

Do not treat this smoke as live broker/relay acceptance. P1-A2 remains **OPEN — NOT PASS — PRODUCTION BLOCKED**. No service install/start, LSA secret, Trust provisioning, object-shard provisioning or live capture occurred in this verification.



## P1-A2 readiness trust source and no-stdio transport — source checkpoint — 2026-12-27

Latest source checkpoint is `main` HEAD `e5203283dfc90ed193262eefaaa09d9d2609d03e`. This supersedes earlier notes that the signed manifest did not carry the coordinator readiness expectations, and that the Node process used inherited stdin/stdout as a possible fallback.

### Readiness metadata source

The TypeScript coordinator uses:
- Coordinator storage schema: `3`.
- Participant-manifest schema: `3`.
- Current participant-manifest digest: `c3713bb5a5f3d2c0d4d0f1c7c81ae1252b2c8768cb2f39ac44607f582e466fbb`.

Native `WindowsDeploymentManifest` schema v2 now requires and pins all three fields. It rejects any other schema/digest tuple. The detached Ed25519 attestation is now type `mysticos-p1-a2-deployment-manifest-v2` and uses the domain-separated v2 signing context. The independent Ed25519 keyring remains schema v1 and remains separate from P5 signing. No real key, manifest, attestation or keyring was generated or provisioned.

`WindowsSupervisorControlPipeProtocol.RunRelayAsync` now receives the parsed `WindowsDeploymentManifest` object as the source of ready-frame expectations, then rechecks the source-supported constants before comparing the Node ready frame. It no longer accepts a loose nullable digest parameter from the caller. The ServiceMain caller is still not wired.

### Standard-handle disposition

Production Node JSONL is exclusively over the authenticated WorkerCommand named pipe. The Node entrypoint now requires WorkerCommand outside explicit injected test-stream mode. If the connection fails before a socket exists, it emits no JSONL fallback to stdout/stderr and returns exit code 1. After connection, fatal and protocol frames use WorkerCommand.

`WindowsJobSession` leaves `STARTF_USESTDHANDLES` unset and all standard-handle fields zero. Standard handles are not a second command channel and are not part of the production worker protocol. A future ServiceMain integration must record pre-connection child startup failures through the retained process exit status and protected Supervisor diagnostics.

### Changed source/document files and exact blobs

- `WindowsDeploymentManifest.cs`: `6fe353f3c2acfdbca2ac2b65128524a086431cbf`.
- `WindowsEd25519SignatureVerifier.cs`: `c4891d16432fd384237074a10bb87d1746fee602`.
- `WindowsSupervisorControlPipeProtocol.cs`: `3056fc1bd5923bacc67e8a932850ed7828adda04`.
- `LotteryEvidenceCaptureSupervisorEntryPoint.ts`: `c2671a9e286418549dcdd54fcc7105e2b4ab70af`.
- `LotteryEvidenceCaptureSupervisorEntryPoint.test.ts`: `171a292c8b77454bdf895c9b77f5e0e3e5076d74`.
- `WindowsJobSession.cs`: `5bb591a95b275d206e92c7c296a8c3a8b6539fa8`.
- Broker contract: `708924d334ac5468a6dbef035855e8d88a0f6e73`.
- Feature README: `08fa82d21677ed203e0a679c425fceb2800f13ed`.

### M1 verification still required for this source checkpoint

The prior control-pipe descriptor and protocol-validator smokes remain valid for their respective previous source versions. They do not verify this new manifest v2, Ed25519 v2 context, mandatory WorkerCommand behavior or no-stdio startup path.

Next M1 gate: fast-forward to `e5203283dfc90ed193262eefaaa09d9d2609d03e`, then Release build, `--windows-deployment-manifest-smoke`, `--windows-ed25519-smoke`, targeted Prettier/ESLint/TypeScript/Vitest for the two changed Node entrypoint files, and `build:lottery-capture-worker`. Do not install/start the service or provision Trust material. No live pipe or relay test is claimed.

P1-A2 remains **OPEN — NOT PASS — PRODUCTION BLOCKED**.


## P1-A2 continuation handoff — Worker credential DPAPI migration PASS — 2026-12-27

**This checkpoint is the current M1 credential status and supersedes older statements above that the LSA Secret was missing, DPAPI was only a fake-data probe, or the production credential provider still read LSA.** Historical LSA investigation remains recorded; the current production source has moved to DPAPI LocalMachine.
### Repository/source checkpoint

- Repository: `nguyenhothanhtuan19101978-creator/MysticOS`
- Branch: `main`
- Source checkpoint exercised on M1: `51901b4c1e0f4480e133e930e1943a1d1d69fa6f`
- The documentation commits immediately following this checkpoint add the detailed migration record and update the feature README and broker contract.
- Relevant source: `WindowsWorkerCredentialStore.cs`, `WindowsWorkerTokenProvider.cs`, `WindowsSupervisorServiceHost.cs`, `Program.cs`.

### M1 result supplied by operator

Release build succeeded with 0 warnings and 0 errors.

Administrative migration command `--windows-worker-credential-migrate-lsa-to-dpapi` reported:

- `WORKER_CREDENTIAL_LSA_READ=PASS`
- `WORKER_CREDENTIAL_DPAPI_LOCALMACHINE_PROTECT=PASS`
- `WORKER_CREDENTIAL_FILE_ACL=PASS`
- `WORKER_CREDENTIAL_DPAPI_ROUNDTRIP=PASS`
- `WORKER_CREDENTIAL_LSA_SECRET_PRESERVED=True`
- `WORKER_CREDENTIAL_PLAINTEXT_LOGGED=False`

The real Supervisor service-context diagnostic reported:

- `WORKER_CREDENTIAL_FILE_ACL=PASS`
- `DPAPI_LOCALMACHINE_UNPROTECT=PASS`
- `WORKER_CREDENTIAL_PAYLOAD_VALID=PASS`
- `WORKER_CREDENTIAL_VALUE_LOGGED=False`
- `WORKER_CREDENTIAL_MIGRATION_AND_PROBE=PASS`
- `LSA_SECRET_PRESERVED=True`
- `SERVICE_STATE=Stopped`

The PowerShell `Start-Service` call reported `ServiceCommandException` because the one-shot diagnostic intentionally sets the service to Stopped before reaching Running. The diagnostic output shows PASS and the service returned to Stopped; this is not a normal production-start acceptance.

### Credential architecture now on M1

- Credential ciphertext file: `C:\\ProgramData\\MysticOS\\Supervisor\\worker-credential.dpapi`.
- DPAPI scope: LocalMachine; flags include UI forbidden.
- Parent directory ACL readback: owner Administrators, protected DACL, not a reparse point, exactly SYSTEM/Admin/Supervisor FullControl; no Worker/Users ACE.
- Credential file DACL enforced by source: protected, non-inherited, exactly SYSTEM FullControl, Administrators FullControl, Supervisor Read (+ Synchronize); no Worker/Users/broad ACE.
- Production `WindowsWorkerTokenProvider.LogonWorker()` now calls `WindowsWorkerCredentialStore.ReadPasswordBytes()`, then keeps the same `LogonUserW(LOGON32_LOGON_BATCH)` operation and downstream Worker token-policy validation.
- The original LSA Secret `L$MysticOSLotteryCaptureWorkerCredential` remains on M1, unchanged. Earlier Supervisor-context LSA `LsaQuerySecret` denial remains unresolved and is no longer on the production read path.

DPAPI LocalMachine by itself does not isolate local users who can read ciphertext. The protected credential-file DACL is therefore required and must remain validated. Do not broaden file or parent permissions.

### Strict acceptance boundary

Proven: elevated migration read, DPAPI protect, file ACL check, constant-time migration round-trip, real Supervisor-context file read/unprotect/payload validation, no plaintext logging, LSA Secret retained, service returned to Stopped.

Not proven: `LogonUserW(LOGON32_LOGON_BATCH)` with the migrated credential under the actual Supervisor service identity; end-to-end `AcquireRestrictedPrimaryToken()`; Node Worker launch; live Worker READY/control/publication relay; graceful stop/drain; or any `lottery.capture` / `xosomb.capture` operation.

P1-A2 remains **OPEN — NOT PASS — PRODUCTION BLOCKED**. Credential migration PASS is not Worker-launch or capture acceptance.

### Next step when resuming

The next controlled slice is token-only validation under the actual Supervisor identity:

1. Read and decrypt the DPAPI credential.
2. Call `LogonUserW(LOGON32_LOGON_BATCH)`.
3. Verify Worker user SID, allow-listed groups/logon SID, exact restricting SIDs, privilege allowlist and Medium integrity.
4. Close the token, zero credential buffers and stop the service.

Do not create a Job Object Worker process, launch Node, enter READY/control relay or execute capture commands during this slice. Separate explicit authorization is required before crossing that boundary.

Do not reset the Worker password; change its account, groups or user rights; change the credential file/parent ACL; or delete the preserved LSA Secret.

### Documentation pointers

- [Worker credential DPAPI migration evidence record](ui/command-center/tools/mystic-lottery-evidence-capture/P1_A2_WORKER_CREDENTIAL_DPAPI_MIGRATION_RECORD.md)
- [Feature README — P1-A2 credential status](ui/command-center/tools/mystic-lottery-evidence-capture/README.md)
- [Node production composition and broker contract — §9.8](ui/command-center/tools/mystic-lottery-evidence-capture/P1_A2_NODE_PRODUCTION_COMPOSITION_AND_BROKER_CONTRACT.md)

<!-- P1-A2-M1-TOKEN-DIAGNOSTIC-2026-12-27 -->
## P1-A2 token-only acquisition diagnostic — M1 — 2026-12-27

This checkpoint records diagnostic evidence only; no policy or authorization boundary is relaxed.

### Source and build
- Worker primary-group validation now explicitly reads TokenPrimaryGroup and requires the local account-domain SID plus RID 513. The .NET SecurityIdentifier constructor was corrected to use the string SID representation.
- A diagnostic-only source path records TokenUser, TokenPrimaryGroup, TokenSessionId, TokenStatistics.AuthenticationId, and each TokenGroups SID with Attributes. It does not change the allowlist or restricted-token policy.
- M1 synchronized the exact Git blob, built Release successfully with 0 warnings / 0 errors, and passed synthetic token policy smoke: group allowlist, exact restricting SIDs, privilege allowlist and Medium integrity.

### Actual M1 token-only probe — FAIL, fail-closed
- Worker SID: S-1-5-21-3186558592-541748550-4220945294-1008.
- Primary group: same account-domain SID plus RID 513.
- Token SessionId: 0. AuthenticationId: 0x000000000234959E. TokenGroups count: 12.
- Notable enabled entries (Attributes 0x00000007): S-1-2-1 Console Logon; S-1-2-0 Local; S-1-5-15 This Organization; S-1-5-64-10 NTLM Authentication.
- Logon SID S-1-5-5-0-37000605 has Attributes 0xC0000007. Medium integrity SID S-1-16-8192 has Attributes 0x00000060.
- Security Event 4624 correlation PASS: AuthenticationId matched TargetLogonId 0x234959E; Logon Type 4, Logon Process Advapi, Authentication Package Negotiate, LmPackageName '-'.
- Seven-day audit found five Worker 4624 events, all Logon Type 4. M1 reports PartOfDomain=False, Domain=WORKGROUP.
- Acquisition still fails closed with WORKER_TOKEN_UNAPPROVED_GROUP:S-1-2-1. No Worker process, Node launch or capture occurred. Service returned to Stopped.

### Interpretation and next investigation
- Batch logon is confirmed. The NTLM Authentication SID is consistent with NTLM; the 4624 Negotiate label and empty LmPackageName do not independently identify the negotiated package.
- Microsoft documents S-1-2-0 as Local and S-1-2-1 as Console Logon. Both are enabled and must not be silently discarded.
- Microsoft documents S-1-5-15 as This Organization, included only with Active Directory accounts and added by a domain controller. Its presence conflicts with the observed WORKGROUP machine and remains unexplained.
- Do not add S-1-2-0, S-1-2-1, S-1-5-15 or S-1-5-64-10 to the authorization allowlist merely to make acquisition pass. Classify authorization groups, logon SID, authentication identity and integrity separately. Keep unknown enabled groups fail-closed.
- Next: investigate why a local WORKGROUP batch logon token contains Console Logon and This Organization, then propose a narrowly justified policy contract. No account, credential, ACL, user-right or service configuration changes are authorized by this checkpoint.

P1-A2 remains OPEN — NOT PASS — PRODUCTION BLOCKED. Worker launch and live capture require separate explicit authorization.


## Mystic Number Lab — M2 XSMB live-data operational checkpoint — 2026-12-28

### Operator read-only evidence (Machine 2)

At local time `2026-12-28T04:40:43.6774815+07:00`, the operator ran the read-only PowerShell audit from the M2 workspace:

`T:\\MysticOs Máy 2\\ui\\command-center`

Observed output:
- `SNAPSHOT_EXISTS=False` for `%LOCALAPPDATA%\\MysticOS\\mystic-number-lab\\xsmb-latest.json`.
- The audit did not emit snapshot metadata because the file was absent.
- `COLLECTOR_PROCESS=NOT_FOUND` for processes whose command line matched `xsmb-live-collector|mystic-number-lab`.

This proves only that the expected snapshot file was absent and no matching process was running at the instant of the audit. It does **not** prove that the collector never ran, that no snapshot exists at another path, or that a scheduled task did not run historically. Task Scheduler history and alternate data paths have not yet been inspected.

### Existing source-level findings on main

- `xsmb-live-collector.ts` contains the XoSoVN live API collection path, structural validation, SHA-256 fingerprinting and snapshot persistence.
- The Vite plugin exposes `/__mysticos/mystic-number-lab/xsmb-live-data` through Vite dev-server middleware and reads the LocalAppData snapshot path above.
- `MysticNumberLabLiveResultsPanel` polls that endpoint and distinguishes LIVE / LOCAL / DEMO. LIVE means fresh API data passed structural validation; it is not independent issuer verification.
- The collector invocation path / scheduler has not been established from the source search so far. No production-server endpoint or verified feed into the P3/P4 Research Runtime has been established.

### Current assessment

**M2 operational real-data ingestion: NOT VERIFIED; expected snapshot absent at audit time.** The current UI/source implementation is not evidence that a live collector is scheduled or that the research runtime consumes real XSMB data.

### Next controlled investigation

Read-only only:
1. Inspect Windows Task Scheduler registrations and available task history for MysticOS / Mystic Number Lab / XSMB collector.
2. Search the expected LocalAppData area and configured project paths for existing XSMB snapshots and collector logs, without moving or modifying them.
3. Compare any discovered task action, working directory, arguments and output path against the collector and Vite plugin contracts on `main`.
4. Only after this evidence is documented, decide whether a collector trigger or production ingestion adapter is required. Do not start the collector, create/modify scheduled tasks, alter configuration, or manufacture a LIVE status during investigation.

This checkpoint is an operational evidence record, not a code change or production acceptance.


## Mystic Number Lab — M2 Task Scheduler registration and last-result checkpoint — 2026-12-28

### Operator read-only evidence (Machine 2)

At local time `2026-12-28T04:43:04.5379975+07:00`, the operator queried Task Scheduler registrations and the Operational event log:

- Exactly one matching registered task: `\\MysticOS-XSMB-Live-Collector`.
- State: `Ready`.
- LastRunTime: `2026-12-27T06:47:38+07:00`.
- LastTaskResult: decimal `267014`, hexadecimal `0x41306`.
- NextRunTime: `2026-12-28T18:35:00+07:00`.
- Action: `C:\\Program Files\\nodejs\\node.exe "T:\\MysticOs Máy 2\\ui\\command-center\\tools\\mystic-number-lab\\xsmb-live-collector.ts" T:\\MysticOs Máy 2\\ui\\command-center`.
- Task Scheduler Operational history was reported as disabled or unavailable by the read-only probe.

### Interpretation

Microsoft's Task Scheduler protocol defines `0x00041306` (`SCHED_S_TASK_TERMINATED`) as: the last run of the task was terminated by the user. It is not the normal successful exit code `0`. The task is currently Ready and has a future scheduled run, but the stored last-run result indicates its previous run did not end as a normal successful completion.

Because Operational history is unavailable, the evidence does not identify who/what terminated the run, whether it was an operator action or another termination path, or what collector work completed before termination. Do not label the 2026-12-27 run as successful. The 2026-12-28 expected snapshot was absent in the separate 04:40 audit.

### Current assessment

- A Windows Scheduled Task registration **does exist**; the earlier source-level absence of an in-repository scheduler trigger did not mean no M2 task was registered externally.
- The registered action invokes Node directly with `xsmb-live-collector.ts` and passes the command-center root as an argument.
- Previous run recorded as terminated; successful collection and snapshot production are **not proven**.
- Next scheduled time is 18:35 on 2026-12-28 (+07:00), but a future schedule is not evidence that execution will succeed.
- Operational history remains unavailable; no log setting was changed.

### Next controlled investigation

Read-only inspection of the exact task definition:
1. Export/query task XML and record principal, logon type, run level, triggers, execution time limit, stop-if-running/ battery conditions, and multiple-instance policy.
2. Inspect task action arguments and working directory as stored in the registered definition.
3. Inspect the collector source entrypoint contract and its expected CLI arguments against that action.
4. Keep Task Scheduler Operational logging unchanged. Do not run, stop, re-register, or modify the task, and do not enable history as part of this investigation.

This checkpoint records registration and last-result evidence only; it is not proof of successful live data collection.


## Mystic Number Lab — cross-check registered task action against collector source — 2026-12-28

Read-only source review on `main` after the M2 task registration audit:

- `xsmb-live-collector.ts` has a direct-entrypoint guard and invokes `main()` when Node executes that file.
- `main()` calls `runCollector()` without options. `runCollector()` writes through `defaultSnapshotPath()`, which resolves from the **task process environment's** `LOCALAPPDATA` (fallback: the process user's home directory).
- Therefore the collector's output path is identity/environment dependent. The interactive M2 audit checked the interactive user's `%LOCALAPPDATA%`; if the scheduled task runs under another principal/profile, its snapshot and status files may be under a different profile. The task principal has not yet been inspected, so this is a hypothesis to test, not a conclusion.
- The actual snapshot digest property is `contentHash` (format `sha256:<64 lowercase hex>`), not `fingerprint`. The collector also writes `xsmb-collector-status.json` beside the snapshot after an attempt completes or all attempts fail.
- The task action's trailing command-center path is not read by the current collector entrypoint; output location is not derived from that argument. The registered action still needs comparison with the task's stored WorkingDirectory and principal.
- `main()` makes up to five collection attempts, waiting five minutes between failed attempts; after the final failure it writes a failed status (best effort) and sets process exit code 1. On success it writes the snapshot and success status.

### Implication for the next audit

Do not change the scheduled task based only on the interactive user's missing snapshot. First inspect the task XML's principal/logon type and action WorkingDirectory. Then inspect the relevant profile's LocalAppData and collector status/snapshot paths, read-only. This will distinguish a different task identity/profile from a collector invocation or API failure.

Source paths:
- `ui/command-center/tools/mystic-number-lab/xsmb-live-collector.ts`
- `ui/command-center/tools/mystic-number-lab/xsmb-live-data-vite-plugin.ts`


## Mystic Number Lab — M2 task principal and execution settings checkpoint — 2026-12-28

### Operator read-only evidence

At local time approximately `2026-12-28T04:43+07:00`, the operator exported the registered task XML for `\\MysticOS-XSMB-Live-Collector`.

Observed XML values:
- Principal UserId SID: `S-1-5-21-3057113196-2164262938-3280137893-1001`.
- LogonType: `InteractiveToken` (task is configured to run using an interactive logon token).
- RunLevel and GroupId were empty in the extracted XML fields.
- ExecutionTimeLimit: `PT30M`.
- MultipleInstancesPolicy: `IgnoreNew`.
- `StartWhenAvailable=true`.
- `DisallowStartIfOnBatteries=true`; `StopIfGoingOnBatteries=true`.
- CalendarTrigger StartBoundary: `2026-12-27T18:35:00+07:00`.
- Registered action: `C:\\Program Files\\nodejs\\node.exe`.
- Arguments: `"T:\\MysticOs Máy 2\\ui\\command-center\\tools\\mystic-number-lab\\xsmb-live-collector.ts"`.
- WorkingDirectory: `T:\\MysticOs Máy 2\\ui\\command-center`.
- The interactive user's LocalAppData was `C:\\Users\\PC\\AppData\\Local`; neither `xsmb-latest.json` nor `xsmb-collector-status.json` existed there during this audit.

The previous task query showed State `Ready`, LastRun `2026-12-27T06:47:38+07:00`, LastTaskResult `267014 / 0x00041306`, and NextRun `2026-12-28T18:35:00+07:00`. Microsoft defines this code as `SCHED_S_TASK_TERMINATED`: the last run was terminated by the user. This status does not identify the actor or the reason. It is not evidence of successful collection.

### Interpretation and unresolved points

- The task has an interactive-token principal, not a proven service/batch identity. Its configured user SID must be mapped to the Windows account and profile before deciding which LocalAppData path the task uses.
- Do not assume that the task principal and the operator's current interactive account are the same merely because both are on M2.
- Task XML output did not include the nested calendar recurrence details, so the recurrence pattern is not established by this output alone. The next-run value is explicitly 2026-12-28 18:35 +07:00.
- A 30-minute execution limit, battery start/stop conditions, and IgnoreNew multiple-instance policy are recorded as configuration facts, not asserted as the cause of the terminated prior run.
- The Task Scheduler Operational log remains disabled or unavailable; no logging configuration was changed.
- Collector status and snapshot were absent from the operator's current LocalAppData. The task may run under another profile; verify SID/profile mapping before checking any alternate path.

### Next read-only check

Map the task's Principal UserId SID to:
1. `whoami /user` for the current interactive session;
2. `Win32_UserAccount` for the local/domain account name;
3. `Win32_UserProfile` for SID-to-LocalPath and Loaded state.

Also inspect the CalendarTrigger's nested recurrence node (`ScheduleByDay`, `ScheduleByWeek`, or repetition) without altering the task. Do not run, stop, re-register, or modify the scheduled task; do not enable Task Scheduler Operational history.


## Mystic Number Lab — M2 task identity/profile and daily recurrence confirmed — 2026-12-28

### Operator read-only evidence

The operator completed the follow-up audit of the registered task `\\MysticOS-XSMB-Live-Collector` at approximately `2026-12-28T04:47+07:00`.

- Current interactive identity: `BUSADMIN\\PC`.
- Current interactive SID: `S-1-5-21-3057113196-2164262938-3280137893-1001`.
- Task Principal UserId SID: the exact same SID.
- SID resolved by `Win32_UserAccount` to local account `BUSADMIN\\PC`; `Disabled=False`.
- SID resolved by `Win32_UserProfile` to `C:\\Users\\PC`; `Loaded=True`, `Special=False`.
- Snapshot and status files were both absent in that profile:
  - `C:\\Users\\PC\\AppData\\Local\\MysticOS\\mystic-number-lab\\xsmb-latest.json`
  - `C:\\Users\\PC\\AppData\\Local\\MysticOS\\mystic-number-lab\\xsmb-collector-status.json`
- Calendar trigger contains `ScheduleByDay` with `DaysInterval=1`; the task is configured for a daily schedule.
- Trigger StartBoundary: `2026-12-27T18:35:00+07:00`.

### Updated interpretation

- The earlier hypothesis that the scheduled task may use a different account/profile is now **ruled out for the inspected task**: the configured principal SID matches the current interactive account and its loaded Windows profile.
- The expected LocalAppData snapshot and status are absent from that exact profile. The absence is not explained by a different task identity.
- The task is configured for daily execution at its 18:35 calendar schedule (StartBoundary plus ScheduleByDay interval 1).
- The previous LastTaskResult remains `267014 / 0x41306` (terminated); Task Scheduler Operational history remains disabled or unavailable. No evidence establishes why it was terminated or how far collector execution progressed.
- Next scheduled execution remains `2026-12-28T18:35:00+07:00` from the earlier task-info query. This is future to the 04:47 audit; it is not a completed run.
- No task was started/stopped/modified, no logging was enabled, and no snapshot/status file was created or changed during these read-only audits.

### Next controlled step

Before the next scheduled run, inspect the collector's exact CLI/runtime requirements and the Node v24.18.0 invocation compatibility, then capture the task's result and resulting snapshot/status after the scheduled window has passed. Keep the task unchanged until the cause is established. Do not manually run the collector or modify the schedule as part of this diagnostic.

This checkpoint supersedes the previous open question about mapping the task SID to a profile and resolving the daily recurrence. It does not establish successful real-data ingestion; Mystic Number Lab production ingestion remains **NOT VERIFIED**.

## Mystic Number Lab — M2 XSMB historical archive recovered for 2026-12-27 — 2026-12-28

### Operator recovery evidence

The operator queried the XoSoVN history endpoint `https://api.xosovnm.net/api/lottery/region/mien-bac?limit=10` from Machine 2. The API returned ten records dated 2026-12-18 through 2026-12-27; the 2026-12-27 record contained the expected 27 prize values.

The first recovery attempt failed because the PowerShell date parser did not recognize the date string `27/12/2026`; direct string matching located the record. The API response represented at least some prize values as JSON numbers, e.g. `g4=6034`, so the recovery script normalized numeric/string values to five-character strings, restoring leading zeroes where needed.

The operator reported the following successful result:

- `RECOVERY=PASS`
- `DRAW_DATE=2026-12-27`
- `RESULT_COUNT=27`
- `LEADING_ZEROES_RESTORED=17`
- Reported SHA-256: `17a3d5e5889e753eb2c2937ea63297c67c08b759dd0b0c1e97f771fb3f9c7e5d`
- Archive path: `C:\Users\PC\AppData\Local\MysticOS\mystic-number-lab\archive\xsmb-2026-12-27.json`

The archive was written separately and the recovery script refused to overwrite an existing archive. It did not replace `xsmb-latest.json`, modify collector status, or execute/modify the Scheduled Task.

### Compatibility and evidence limits

The archive uses the collector snapshot's top-level field names and five-digit string result representation. However, the reported digest was generated by the PowerShell recovery serialization and has not yet been independently recomputed against the Node collector's exact canonical serialization. Treat the recorded digest as the recovery script's reported hash until that comparison is performed.

The current `xsmb-live-collector.ts` implementation's `normalizeTier()` accepts only five-digit **strings**. The history endpoint response observed during recovery included numeric prize values (for example, `6034`), which the collector rejects. This is a concrete compatibility defect for that response shape; do not broaden validation without a focused code change and tests.

The archive is a historical recovery from the XoSoVN history endpoint, not proof that the 2026-12-27 scheduled task completed. Task Scheduler still reports the previous run as terminated (`0x41306`), and Operational history remains unavailable. No task was rerun or changed.

### Current assessment
**2026-12-27 historical XSMB data recovered to M2 as a separate archive: PASS (operator-reported). Production LIVE snapshot and scheduled collection success remain NOT VERIFIED.**

Next: independently read back and validate the archive on M2, compare its content digest using Node's collector canonicalization, and separately decide whether to fix numeric API normalization in the collector. Preserve the recovered archive; do not overwrite the current LIVE snapshot.


## Mystic Number Lab — M2 XSMB archive Node integrity verification — 2026-12-28

### Operator verification evidence

The operator independently read the recovered archive on M2 using Node.js and recomputed the digest using the collector's canonical serialization: `JSON.stringify({ drawDate, results })` followed by SHA-256.

- `ARCHIVE_READ=PASS`
- `DRAW_DATE=2026-12-27`
- `RESULT_COUNT=27`
- Stored digest: `sha256:17a3d5e5889e753eb2c2937ea63297c67c08b759dd0b0c1e97f771fb3f9c7e5d`
- Node-recomputed digest: the exact same value.
- `HASH_MATCH=true`
- Source metadata: `LIVE/XoSoVN`; the artifact is a historical archive obtained from the XoSoVN history endpoint, not evidence of a successful scheduled live collection.

### Updated assessment

The 2026-12-27 historical archive's schema, 27 five-digit string results, draw date, and SHA-256 digest are independently validated with Node using the collector's canonical serialization. Archive integrity: **PASS**. The archive was not modified.

The collector compatibility defect remains open: the current TypeScript normalizer accepts only string results, while the observed API history payload includes numeric prize values. The next bounded code change is to normalize valid integer results to five-digit strings (preserving leading zeroes), reject out-of-range/non-integer values, and add targeted regression tests. No code has yet been changed by this checkpoint.

The expected production snapshot and scheduled task success remain **NOT VERIFIED**. No scheduled task was run or changed as part of archive verification.


## M2 XSMB numeric prize normalization and main synchronization — 2026-12-28

### Code change and verification

- Updated `ui/command-center/tools/mystic-number-lab/xsmb-live-collector.ts` so prize-tier normalization accepts valid five-digit strings and safe integer JSON values from 0 through 99999; numeric values are converted to five-character strings with leading zeroes preserved.
- Invalid numeric values (negative, above 99999, fractional, non-finite, null and boolean) remain rejected. Existing tier cardinality, 27-result validation, draw-date checks and non-empty G8 rejection remain in place.
- Updated `xsmb-live-collector.test.ts` with numeric normalization and invalid-value regression coverage.
- Operator-provided targeted gate evidence before synchronization: Prettier PASS, ESLint PASS, TypeScript PASS, Vitest PASS (1 file, 7 tests). These gates were run against the XSMB patch before the remote-main merge; no claim is made that the full merged repository was re-gated afterward.

### Main synchronization and publication

- Local XSMB commit: `15f0f0aa94f12f047f512e34d7eb4f86d7d89aae` — `fix: normalize numeric XSMB prize results`.
- Remote main was fetched at `fbf27fe4e12e0de9c2989b5aa3f2b8041efa1e7a`; common base: `0b9dbf1b9f0372fffa7229bcb0c1fba12c1eb88e`.
- A clean merge-tree preflight completed with no conflicts and no untracked-path collisions.
- Merge commit: `2bca98463be699f406e526b9ff5fd94c999d271c` — `Merge remote-tracking branch 'origin/main'`.
- Merge tree was checked to retain both case-distinct Git paths and their GitHub blob identities: `docs/README.md` = `1b78b07f91029377f2e854dcf9758ae3dadc8787`; `docs/readme.md` = `c41327357660124ee213bfff404d0d381c257d83`. The XSMB collector and test are also present in the merge tree.
- `git push origin main`: PASS; remote advanced from `fbf27fe4e` to `2bca98463`.
- Post-push fetch verified local HEAD and `origin/main` both equal `2bca98463be699f406e526b9ff5fd94c999d271c`.

### Local preservation and operational boundary

- The M2 working tree still contains unrelated local modifications and untracked artifacts: `SpatialTempleShellSurface.tsx`, its test, diagnostics component/test, release-backups metadata, reality-proof-vault script, and WindowsSupervisor `bin/` and `obj/` build outputs. They were not staged or included in the push.
- On the Windows working tree, `docs/readme.md` appears modified because Git tracks both `docs/README.md` and `docs/readme.md` as distinct paths while the filesystem is case-insensitive. GitHub main has both distinct blobs; the merge tree retains both. Do not stage, revert, delete or rename either README as an incidental cleanup.
- XSMB numeric normalization code is published on main. The recovered 2026-12-27 historical archive remains independently Node-hash verified and unchanged.
- Production LIVE snapshot creation and successful scheduled collector execution remain **NOT VERIFIED**. Do not infer runtime collection success from source tests or the historical archive.
- M1 P1-A2 remains **OPEN — NOT PASS — PRODUCTION BLOCKED**; this M2 merge does not authorize worker launch, account/credential/ACL changes, service installation/start, or live capture.


## Mystic Number Lab — M2 XSMB Node 24 entrypoint and scheduled-run readiness review — 2026-12-28

### Source review on GitHub main

Reviewed at repository HEAD after the M2 numeric-normalization merge and handoff update:

- `ui/command-center/package.json` declares `"type": "module"`, Node engine `24.18.x`, and npm `11.16.x`.
- `tools/mystic-number-lab/xsmb-live-collector.ts` uses Node built-in `node:` modules, ESM imports, top-level await in its direct-entrypoint guard, and no third-party runtime imports. Its entrypoint calls `main()` when Node executes the TypeScript file directly.
- The registered M2 Task Scheduler action previously inspected invokes `C:\\Program Files\\nodejs\\node.exe` with the collector `.ts` file and the command-center root as a trailing argument. The collector currently does not consume that trailing argument; its output path is derived from the task process `LOCALAPPDATA` (or the home-directory fallback).
- The collector makes up to five attempts, with four five-minute waits between failed attempts. The previously inspected task has a 30-minute execution limit. The retry waits alone total 20 minutes; actual request/processing time is additional.
- The Vite dev-server plugin reads the same LocalAppData snapshot path and classifies data as LIVE only when schema/provenance checks pass, the snapshot is no older than 26 hours, and there is no later failed-attempt status.

### Assessment

- Static source review found no additional source change required merely to make the registered Node 24.18 direct-entrypoint invocation structurally compatible.
- This is a source-level compatibility assessment, not proof that the scheduled task actually launched Node, completed collection, or wrote a snapshot.
- The 30-minute task execution limit leaves a finite retry window; do not infer that all five attempts will complete if request latency or retries consume the remaining time.
- No scheduled task was started, stopped, re-registered, or modified. No collector was manually executed. No logging configuration or data file was changed.

### Next controlled action — read-only post-schedule verification

After the scheduled window of 18:35 (+07:00) on 2026-12-28 has passed, inspect only:

1. Task `\\MysticOS-XSMB-Live-Collector` LastRunTime, LastTaskResult, and NextRunTime.
2. The task principal's LocalAppData files `MysticOS\\mystic-number-lab\\xsmb-latest.json` and `xsmb-collector-status.json`.
3. Snapshot schema, draw date, all 27 five-digit results, fetchedAt and canonical Node SHA-256 contentHash.
4. Whether status is success or failed and whether its lastAttemptAt is later than the snapshot fetchedAt.

Keep the task and its configuration unchanged. Do not launch the collector manually or manufacture/overwrite a LIVE snapshot. If the scheduled execution is not successful or evidence is absent, preserve the exact task result and available logs before proposing any change.

### Current status

- XSMB numeric normalization code: published on `main`; targeted Prettier, ESLint, TypeScript and Vitest evidence remains PASS at the pre-merge patch checkpoint.
- Main merge and push: verified at `2bca98463be699f406e526b9ff5fd94c999d271c`.
- Handoff documentation: updated and read back from GitHub main.
- Historical 2026-12-27 archive: independently Node-hash verified; unchanged.
- Scheduled production snapshot and successful recurring collection: **NOT VERIFIED**.
- M1 P1-A2: **OPEN — NOT PASS — PRODUCTION BLOCKED**; this M2 review grants no M1 provisioning or runtime authorization.


## Mystic Number Lab — separate execution environment from XSMB source labels — 2026-12-28

### Change published to main

- `MysticNumberLabResearchWorkbench.tsx`: launcher identifies execution environment only as `LOCAL/DEV` or `PRODUCTION`. The 16-draw synthetic research fixture is described separately as a Local/Dev research fixture, explicitly not as the XSMB source.
- `XSMB27ForecastPanel.tsx`: renamed the environment prop to `environmentMode` and restricted it to `LOCAL/DEV | PRODUCTION`; it no longer accepts `DEMO` or `LOCAL` as environment labels. XSMB source data remains carried by the `XSMBLiveResponse`.
- `MysticNumberLabLiveResultsPanel.tsx`: made the displayed label explicit as `xsmbSourceMode`; it is read from the endpoint response and is `DEMO` only when there is no snapshot.
- `xsmb-live-data-vite-plugin.ts`: extracted `resolveXSMBSnapshotSourceMode`. It returns `LIVE` only for a valid snapshot already passing the existing schema/provenance checks, non-negative age within 26 hours, and no later failed collector attempt. A valid but stale/failed snapshot is `LOCAL`; invalid or absent snapshot remains `DEMO`.
- Updated Workbench and forecast tests for the environment/source distinction. Added focused plugin classification tests for fresh, stale, future-dated, invalid-age and later-failure cases.

### Safety and data boundary

- No 16-draw fixture is substituted into the XSMB live-results panel.
- No code path forces `LIVE` to suppress warnings; LIVE remains gated by the snapshot checks.
- Historical archive `archive/xsmb-2026-12-27.json` was not accessed or modified by this change.
- No collector was manually launched. The Scheduled Task and its configuration were not changed.

### Publication and verification state

- Direct GitHub contents updates were committed to `main`; latest code commit: `adf701f32bfeb84ac177cc0ea3af027c0528240b`.
- Source files and tests were fetched back from `main` after the updates. Local Prettier, ESLint, TypeScript and Vitest gates have not been run against this remote-only patch; do not represent them as PASS.
- Runtime display still depends on the browser receiving the Vite endpoint response. This code change does not establish that a valid production snapshot currently exists or that the scheduled collector has succeeded.

- Follow-up hardening: a browser fetch/transport error now preserves the last endpoint-derived XSMB source classification; the UI no longer invents `LOCAL` merely because a refresh request failed. The latest code commit is `485ceb5b74598b6ab6ddeafdc3799990ab3bfb75`.


## Mystic Number Lab — XSMB source classification only after endpoint check — 2026-12-28

### Follow-up hardening on main

- `MysticNumberLabLiveResultsPanel.tsx` now starts with no source classification. It displays a neutral snapshot-checking state until the Vite endpoint responds; it validates the response mode and requires `DEMO` to pair with a null snapshot, while `LIVE`/`LOCAL` must carry a snapshot object. A structured HTTP 404 `{ sourceMode: DEMO, snapshot: null }` is treated as the endpoint's checked no-snapshot result. Transport/parse errors do not manufacture `LOCAL` or `DEMO`; they preserve the last checked result and surface an error.
- `MysticNumberLabResearchWorkbench.tsx` tracks whether the endpoint has returned a checked result and passes that state to the XSMB forecast panel. The initial placeholder cannot be displayed as an XSMB source label.
- `XSMB27ForecastPanel.tsx` requires explicit `sourceModeChecked`, displays environment (`LOCAL/DEV` or `PRODUCTION`) separately from XSMB source (`LIVE`/`LOCAL`/`DEMO`), and uses snapshot-derived source mode—not environment—in data-status rows. Before the check completes it displays a pending state, not a source classification.
- Added regression coverage for independent environment/source labels, pending source status, and endpoint-confirmed DEMO when the plugin returns the structured 404 response. Existing plugin classification tests cover LIVE only within freshness and without a later failed attempt, and LOCAL for stale/future/invalid-age or later-failure cases.

### Boundaries and verification

- `LIVE` continues to require the existing plugin schema/provenance checks plus age 0–26 hours and no later failed collector attempt. Invalid/missing snapshots are classified `DEMO`; valid but stale or post-failure snapshots are `LOCAL`.
- The Local/Dev 16-draw research fixture remains separate from XSMB source classification and is never used as XSMB fallback data.
- Historical `archive/xsmb-2026-12-27.json` was not accessed or changed. No collector launch and no Scheduled Task change were made.
- Latest code commit on `main` at this checkpoint: `afcff618e9f7b98941a184e401b9e8a0da86b9e9`. Relevant source/test files were fetched back from `main` and checked for remaining environment-to-source label coupling.
- Prettier, ESLint, TypeScript and Vitest were not executed against these remote commits. Do not mark local gates PASS until they are run in the project workspace.


## Mystic Number Lab — source/environment separation local gates and main publication — 2026-12-28

### M2 local verification evidence supplied by operator

- Main synchronization before local checks: fast-forward from `2bca98463` to `bcd51dea5` (`origin/main`).
- Prettier: PASS — all eight scoped Mystic Number Lab files matched formatting.
- ESLint: PASS — zero errors; one pre-existing/non-blocking `react-hooks/exhaustive-deps` warning at `MysticNumberLabResearchWorkbench.tsx` was reported on the earlier lint run.
- TypeScript: PASS — project build-mode typecheck completed after fixing missing Testing Library query destructuring and the NodeNext `.js` import extension in the plugin test.
- Vitest: PASS — 5 targeted files, 23 tests passed. This includes Workbench, LiveResultsPanel, ForecastPanel, proposal generator, and Vite plugin source-classification tests.
- The first Vitest attempt after the TypeScript repair had one stale assertion expecting `LOCAL/DEV` in a data-source status cell. The test was corrected to expect `DEMO` for the no-snapshot fixture; the rerun passed all 23 tests.

### Commit and remote synchronization

- Commit: `180b6f16cf68a6fb3f92003030c1a35849f0147d` — `fix: validate Mystic Number Lab source label separation`.
- Commit contains six changed files (formatting plus test assertion/query/import and focus-ref cleanup); the other two scoped files were already unchanged after synchronization and therefore did not add new commit content.
- `git push origin main` succeeded. Post-push fetch confirmed `LOCAL_HEAD=180b6f16cf68a6fb3f92003030c1a35849f0147d`, `REMOTE_HEAD=180b6f16cf68a6fb3f92003030c1a35849f0147d`, `REMOTE_SYNC=True`.
- Git's LF-to-CRLF messages during `git add` were line-ending conversion warnings; they did not prevent staging, commit or push.

### Current status and operational boundary

- Mystic Number Lab source/environment label separation: targeted Prettier, ESLint, TypeScript and Vitest gates PASS; commit pushed and remote sync verified.
- `LIVE` remains reserved for a snapshot passing existing schema/provenance checks, non-negative age within 26 hours, and no later failed collector attempt. Stale/failed valid snapshot is `LOCAL`; missing/invalid snapshot is `DEMO`.
- The 16-draw Local/Dev research fixture is not an XSMB source and is not used as a fallback for live results.
- No collector was manually launched; Scheduled Task was not modified; historical `archive/xsmb-2026-12-27.json` was not accessed or changed by these code/gate operations.
- These code gates do not establish that a production XSMB snapshot currently exists or that the recurring scheduled collector has succeeded. Production scheduled collection remains **NOT VERIFIED**.
- M1 P1-A2 remains **OPEN — NOT PASS — PRODUCTION BLOCKED**; this M2 work does not authorize M1 account, credential, ACL, service or broker changes.


## M2 XSMB — latest real draw snapshot before today's draw — 2026-12-28

### Source-mode correction published on main

- `xsmb-live-data-vite-plugin.ts` now validates the snapshot `sourceUrl` is HTTPS on `api.xosovnm.net`, requires an ISO `drawDate`, and returns `LIVE` only when the snapshot draw date equals the current Vietnam date in addition to the existing 0–26h freshness and no-later-failed-attempt conditions.
- A structurally valid XoSoVN snapshot for an earlier draw is `LOCAL`, even if it was fetched moments ago. This prevents downloading 27/12 history before the 28/12 draw and incorrectly presenting it as today's LIVE draw.
- Added resolver regression coverage for previous-date snapshots. Latest source code commit: `87b60e5dc10a2519dcf8890fd790c5fd3b29b96d`; plugin test was updated on main immediately before it.
- Existing collector source and retry policy remain unchanged.

### Operational method for M2

- Before 28/12/2026 XSMB results are available, request the XoSoVN current endpoint first; if it does not contain a complete current-date record, fall back to the XoSoVN history endpoint and choose the latest complete valid real draw.
- Build `xsmb-latest.json` with `source=LIVE`, provider/source URL provenance, draw date, fetchedAt and canonical SHA-256 using the existing `validateXSMBRecord` normalizer. The plugin then classifies the previous draw as `LOCAL`; once a complete 28/12 record is returned, the same path can classify it as `LIVE`.
- Write only `LOCALAPPDATA\MysticOS\mystic-number-lab\xsmb-latest.json` atomically. Do not modify `archive\xsmb-2026-12-27.json` or manufacture collector status. Do not manually invoke the collector as part of this one-off latest-snapshot hydration. Do not change the Scheduled Task.

### Current verification boundary

- Public XSMB listings checked at 05:38 (+07:00) on 28/12/2026 showed today's draw scheduled for 18:15 and no 28/12 result yet; the latest complete listed draw was 27/12/2026. This makes `LOCAL` the truthful expected label for the current pre-draw hydration.
- Newer-draw-date plugin change and regression test are committed on `main`; M2 still needs to fast-forward, run targeted Prettier/ESLint/TypeScript/Vitest, hydrate the snapshot from XoSoVN and verify the Vite endpoint hash/mode.
- M1 P1-A2 is independent and remains **OPEN — NOT PASS — PRODUCTION BLOCKED**.

## M2 XSMB — tier-width validation and endpoint checkpoint — 2026-12-28

### Prize digit-width rule published on main

- Canonical widths: ĐB/G1–G3 = 5 digits; G4–G5 = 4 digits; G6 = 3 digits; G7 = 2 digits.
- Collector normalization and Vite endpoint validation/tests now enforce the tier-specific widths.
- Latest related code commit on `main`: `9e3c8b97b717365a29a61dae3830ef3a4ae5cb92` (`Format XSMB tier width assertions`); implementation commit: `3dc03c69d9c9c16514994012765ec6ba550f9aab`, test commit: `8ffef3385987e9aabe07e77a35bbfe749a905817`.

### M2 runtime evidence supplied by operator

- Endpoint checked through Caddy `5173` → Vite `5174`:
  `https://localhost:5173/__mysticos/mystic-number-lab/xsmb-live-data`.
- Result: HTTP 200; `XSMB_ENDPOINT=PASS`; `SOURCE=LOCAL`; `DATE=2026-12-27`; `COUNT=27/27`.
- Endpoint snapshot hash matches `xsmb-latest.json`.
- This verifies the local 27/12 snapshot and endpoint path; it does not establish a 28/12 LIVE draw or successful scheduled collection.

### Remaining operational status

- Scheduled Task automatic execution remains **NOT VERIFIED**. The actual `LIVE` check is pending the scheduled window at 18:35 (+07:00) on 2026-12-28.
- M1 P1-A2 remains **OPEN — NOT PASS — PRODUCTION BLOCKED**.
- The sole next action: after 18:35 (+07:00) today, re-check the endpoint and confirm `SOURCE=LIVE`, `DATE=2026-12-28`, `COUNT=27`. If those exact conditions are not met, preserve the observed result and do not mark LIVE/PASS.


## M2 local workspace cleanup and resume checkpoint — 2026-12-28 07:21 (+07:00)

### Local-only cleanup confirmed by operator

The operator confirmed removal of the following out-of-scope local-only items from the M2 working copy:

- `src/features/mystic-number-lab/components/MysticNumberLabIndependentDiagnostics.tsx`
- `src/features/mystic-number-lab/components/MysticNumberLabIndependentDiagnostics.test.tsx`
- `scripts/mysticos-reality-proof-vault.ps1`
- `tools/mystic-lottery-evidence-capture/windows-supervisor/bin/`
- `tools/mystic-lottery-evidence-capture/windows-supervisor/obj/`

Preservation checks explicitly reported:

- `release-backups/`: retained.
- Git stashes: retained.
- Tracked local edits: retained.
- No commit or push was performed for this cleanup; it was local workspace housekeeping, not a source change to publish.

### Items intentionally retained

- `release-backups/` (including the older release `dist` snapshot).
- `docs/readme.md`: retained because Git tracks it separately from `docs/README.md`, while the Windows filesystem is case-insensitive. Do not stage, revert, delete or rename either path as incidental cleanup.
- `src/ui/mystic-space/layout/SpatialTempleShellSurface.tsx` and its test: retained; do not alter without a separate scoped request.
- Existing XSMB and unrelated Git stashes: retained; do not pop or drop them without explicit authorization.

### M2 XSMB operational state at this checkpoint

- Local time: 2026-12-28 07:21 (+07:00), before the configured 18:35 (+07:00) scheduled window.
- The previously recorded task state/result remains historical evidence only: `Ready`, prior result `0x41306` (terminated), with next run scheduled for 18:35. No post-18:35 execution evidence is present in this checkpoint.
- Scheduled production collection and a 2026-12-28 `LIVE` snapshot therefore remain **NOT VERIFIED**. Do not infer success from source gates, the 2026-12-27 historical archive, or the existing 2026-12-27 `LOCAL` endpoint response.
- No collector was manually run and no Scheduled Task configuration was changed.

### Resume action

After 18:35 (+07:00) on 2026-12-28, perform the previously specified read-only verification of task LastRunTime/LastTaskResult/NextRunTime, principal LocalAppData snapshot/status, 27-result schema and canonical content hash, then check the endpoint for `SOURCE=LIVE`, `DATE=2026-12-28`, and `COUNT=27/27`. Preserve exact observed evidence; if any condition is absent, keep the result **NOT VERIFIED** and do not modify the task or manufacture a snapshot.

M1 P1-A2 remains a separate workstream and **OPEN — NOT PASS — PRODUCTION BLOCKED**. This M2 cleanup does not authorize any M1 identity, credential, ACL, service, broker or live-capture operation.

## M2 Environment Bootstrap — Caddy HTTPS ingress reuse checkpoint — 2026-12-28

### Source and implementation state

- Reviewed current main implementation: ui/command-center/tools/environment-bootstrap/bootstrap.mjs, services.manifest.mjs, services.manifest.test.mjs and README.md.
- Phase 1 bootstrap/manifest changes and formatting were already published to main; latest recorded formatting commit: e0b9a1cd8 (style: format environment bootstrap).
- Existing service manifest tests cover port resolution and conflicts. They do not exercise the Caddy process-reuse branch.
- bootstrap.mjs verifies Vite port availability before invoking startCaddyIngress(). Therefore, normal bootstrap start while the existing Vite listener owns port 5174 fails at the Vite availability check before reaching Caddy reuse. mysticos:bootstrap:check is read-only preflight and does not execute the reuse branch.

### M2 runtime evidence supplied by operator — 2026-12-28

- Caddy listener PID: 12052.
- Process identity: caddy.exe; command line contains standalone run; marker CADDY_REUSE_IDENTITY=PASS.
- Parent process: PID 3380, powershell.exe. Parent identity is informational and is not a rejection condition in the current bootstrap matcher.
- Caddy Admin API: ADMIN_CONFIG_READ=PASS; one HTTP server, srv0, listens on 127.0.0.1:5173.
- Active route: host matcher localhost; reverse proxy upstream 127.0.0.1:5174.
- HTTPS probe: https://localhost:5173/ returned HTTP 200.
- These observations confirm the current Caddy process and active ingress route satisfy the bootstrap reuse identity/configuration checks. They do not prove that the bootstrap itself has executed the reuse branch.

### Current deployment status

- Existing Caddy HTTPS ingress on localhost:5173 → Vite 127.0.0.1:5174: RUNTIME VERIFIED by operator-provided process, Admin API, route and HTTP probes.
- Caddy reuse eligibility based on current source predicates and observed runtime state: PASS.
- Actual execution of startCaddyIngress() reuse path through bootstrap: NOT VERIFIED.
- No service was started, stopped, killed, restarted or reconfigured during this checkpoint. No Caddyfile, ACL, credential, identity or SQLite data was changed.
- Do not run npm run dev or bootstrap start while Vite already occupies 5174: the current startup sequence checks that port before reaching Caddy reuse. Do not stop PID 12052 or the existing Node/Vite process merely to force this test.

### Next deployment actions — ordered and bounded

1. Add a narrow automated test seam for Caddy reuse in bootstrap.mjs (or extract the smallest testable Caddy runtime helper) so tests can supply controlled listener PID/process metadata, Admin API route data, TCP readiness and TLS readiness. Keep production behavior and current fail-closed checks unchanged.
2. Add targeted tests for exact caddy.exe + run identity; PID mismatch; missing/incorrect localhost route; incorrect upstream; occupied but unverifiable port; verified reuse without registering the existing process as a managed child; and TLS readiness failure. Do not add a permissive fallback.
3. Run only the relevant Prettier, ESLint, Node syntax and targeted Vitest checks for changed files. Commit and push directly to main; fetch updated file(s) back to verify publication. Do not run or monitor GitHub Actions.
4. On M2, synchronize main with fast-forward while preserving all local changes, untracked files, backups and stashes. Run targeted tests locally if the source change requires it; do not stage unrelated paths, especially either case-distinct docs/README.md and docs/readme.md.
5. For runtime acceptance, use an isolated test harness with separate temporary ports/configuration and a test-owned Caddy process only after confirming the harness cannot affect current 5173/5174 services or existing data. If isolation cannot be demonstrated, retain the runtime reuse branch as NOT VERIFIED; do not stop or replace active Caddy/Vite processes without separate explicit authorization.

### Scope boundary

This checkpoint does not authorize any change to Caddy runtime configuration, service lifecycle, ports currently in use, Founder/Zalo credentials, Windows identities, ACLs, Reality Proof trust material, SQLite databases, scheduled tasks, or live capture. M1 LotteryEvidenceCapture P1-A2 remains a separate workstream and OPEN — NOT PASS — PRODUCTION BLOCKED.

## M2 Environment Bootstrap — Caddy reuse test seam implementation — 2026-12-28

### Source changes published to main

The Caddy reuse branch has been isolated behind a dependency-injected runtime helper. The production adapters remain responsible for Windows listener PID discovery, CIM process inspection, Caddy Admin API retrieval, TCP readiness and TLS readiness.

Files added or changed:
- `ui/command-center/tools/environment-bootstrap/caddy-ingress-runtime.mjs`
  - Exact process predicate: PID equality, case-sensitive `caddy.exe`, standalone `run` command token.
  - Pure active-route predicate: listener `127.0.0.1:<ingress>`, host matcher `localhost`, reverse-proxy upstream `127.0.0.1:<vite>`; nested subroutes retain inherited host matching.  - Reuse orchestration is injected with the existing process/config/readiness adapters and fails closed for an occupied but unverifiable port.
  - Existing Caddy is passed to TLS readiness with `child=null`; the helper has no child-registration or process-stop dependency.
- `ui/command-center/tools/environment-bootstrap/caddy-ingress-runtime.test.mjs`
  - Eight focused tests cover exact executable/command identity, PID mismatch, missing/wrong host route, wrong upstream, occupied unverifiable port, verified reuse without child ownership, TLS readiness failure, and unused port.
- `ui/command-center/tools/environment-bootstrap/bootstrap.mjs`
  - Production startup now delegates the reuse decision to the helper.
  - CIM lookup returns process metadata for the PID; the shared predicate enforces the exact executable and command identity. The existing Windows listener lookup, Admin API endpoint/timeout, TCP probe and TLS probe remain in use.
  - Caddy spawn still occurs only when the helper reports that the ingress port is unused.

Publication commits, in order:
- `7518715f0dfc6464a891898630498f6afd7ae241` — add runtime helper.
- `2114ffd00dd0f05e56ac360b546a2370820b5122` — correct standalone `run` token matcher.
- `999e2c8104714355f3b660b5febc8c307ee2038d` — integrate helper into bootstrap.
- `ffc366e902dbaae127db00379fb58d4900a8a971` — add focused tests.

The files were fetched again from GitHub `main` after publication. Current fetched blob SHAs:
- `bootstrap.mjs`: `6d8e345820ecd9d004203a0406c071b9746298eb`
- `caddy-ingress-runtime.mjs`: `485a8bf21702ea63659f5ef91dfd04df599dbdb7`
- `caddy-ingress-runtime.test.mjs`: `8f80caee2f0b93b6ce91cdac107181e4ac5736e5`

### Verification status

- GitHub source review and fetch-back: PASS.
- Local M2 Prettier, ESLint, Node syntax, targeted Vitest and bootstrap check after this change: **PENDING operator execution**.
- Runtime reuse execution against the existing active Caddy/Vite: **NOT VERIFIED**.
- No runtime service/process was started, stopped, killed or restarted. No Caddyfile, port, credential, identity, ACL, SQLite, scheduled task or live-capture state was changed.

### Next action

On M2, fast-forward the existing workspace to `origin/main` without stashing, resetting, cleaning or discarding local work; then run only the changed-file Prettier/ESLint/Node syntax checks, the new Caddy helper test plus the existing service manifest test, and `npm run mysticos:bootstrap:check`. If the fast-forward refuses because of local changes, stop and preserve the workspace; do not resolve conflicts by overwriting. If all checks pass, record local gate PASS. Do not execute bootstrap start while active Vite owns port 5174. Runtime acceptance remains separate and must use an isolated test-owned Caddy harness, or stay NOT VERIFIED.

### Scope boundary

No changes to active M2 Caddy/Vite services or ports. No broad test suite, GitHub Actions, runtime config edits, service lifecycle changes, credentials, ACLs, identities, Reality Proof trust material, SQLite, scheduled tasks or live capture. M1 P1-A2 remains separate and OPEN — NOT PASS — PRODUCTION BLOCKED.


## M2 Environment Bootstrap — isolated Caddy reuse runtime acceptance — 2026-12-28

### Production source correction

- The production Admin API adapter in `ui/command-center/tools/environment-bootstrap/bootstrap.mjs` now sends `Origin: http://127.0.0.1:2019` when reading `/config/apps/http/servers`.
- Reason established from runtime logs: Caddy 2.11.9 rejected Node fetch requests carrying `Sec-Fetch-Mode: cors` but no `Origin`, returning HTTP 403. The adapter previously converted this into an unverifiable route result and failed closed.
- Source commit published directly on `main`: `9a76aaa62f111c0fb91872ff38bf71caf5d48147` — `fix: send trusted origin to Caddy admin API`.
- M2 fast-forwarded from `526af8b6a` to `9a76aaa62`. Formatting was applied locally; the resulting source matched the remote/index, so no additional local source commit was created. Existing `docs/readme.md` and `release-backups/` were preserved and excluded.
- Targeted local checks reported: Prettier PASS after format; ESLint PASS; Node syntax check PASS; `caddy-ingress-runtime.test.mjs` 8/8 PASS. The attempted local commit correctly failed with “no changes added to commit”; no empty commit was created and no additional push was needed for this source fix.

### Isolated runtime acceptance — operator output

A test-owned Caddy 2.11.9 process was launched by the temporary harness on isolated ports:
- HTTPS ingress: `127.0.0.1:25173`
- HTTP upstream: `127.0.0.1:25174`
- Admin API: `127.0.0.1:25179`
- Test-owned Caddy PID: `18356`

Final operator markers:
- `REUSE_LOG=Reusing the verified Caddy process (PID 18356)...`
- `TEST_CADDY_PID=18356`
- `TEST_CADDY_ROUTE=PASS`
- `TEST_CADDY_TLS_HTTP=200`
- `CADDY_ISOLATED_REUSE=PASS`
- `HARNESS_EXIT=0`
- `NEW_CADDY_TRUST_CERTIFICATES=0`

Conclusion: **isolated helper runtime reuse path PASS**. The helper identified the exact test-owned Caddy process, verified the approved localhost ingress route and upstream, passed TLS readiness, and reused the process without treating it as a bootstrap-managed child. The harness's cleanup returned successfully. This is not an execution of the complete `bootstrap.mjs` production startup sequence, and it does not establish end-to-end production bootstrap acceptance.

### Trust-store observation and safety boundary

- The harness was changed to use Caddy global option `skip_install_trust`; the final run added zero Caddy certificates to `CurrentUser\\Root`.
- A prior failed harness run had already resulted in a Caddy root certificate with thumbprint `9B95E96CEDF5E6994AAE06489A525378F89D744D` in `Cert:\\CurrentUser\\Root` (NotBefore 2026-12-28 08:26:52). A second Caddy root certificate, `64F9029B7C2823E2B16868D9D49514A5C4D9BA66`, had NotBefore 2026-11-21 and predates this harness run.
- Neither certificate was deleted or modified. The origin/source of the older certificate remains independent of this test; the newer thumbprint remains present and requires a separately authorized trust-store cleanup decision if removal is desired.
- The active MysticOS Caddy/Vite processes on production ports 5173/5174 were not used, stopped, killed, restarted or reconfigured. The harness used only its isolated test ports and temporary data/config directories.

### Remaining scope

- Caddy helper runtime reuse acceptance: **PASS**.
- Targeted source checks: **PASS** as recorded above.
- Full production `bootstrap.mjs` startup/reuse sequence: **NOT VERIFIED**; normal startup still checks Vite port availability before reaching Caddy reuse, and the current active Vite owns 5174.
- No GitHub Actions CI was run or monitored.
- Preserve `docs/readme.md`, `release-backups/`, existing stashes and other unrelated local work. Do not remove trust-store certificates without explicit authorization.
- M1 LotteryEvidenceCapture P1-A2 remains separate and **OPEN — NOT PASS — PRODUCTION BLOCKED**.


## M2 Environment Bootstrap — production Caddy orchestrator reuse branch runtime acceptance — 2026-12-28

### Source publication and local gates

The Caddy startup branch was extracted from `bootstrap.mjs` into the dependency-injected `caddy-ingress-bootstrap.mjs`, and bootstrap now delegates its Caddy startup call to that module. The extracted module preserves the Windows-only guard, absent-Caddyfile behavior, production profile defaults (ingress 5173 / Vite 5174 / Admin API 2019), Caddy executable resolution, Caddyfile validation, verified reuse, fail-closed behavior for occupied/unverifiable ingress, child spawn when ingress is unused, and TLS readiness.

Relevant source publication history on `main`:
- `8304ae3314a1f7db56808d0323ae8d8b1bbfd7c4` — create Caddy ingress orchestration module.
- `88cb7558c97556d75cd1c12a501e1518b074b356` — use the shared route predicate rather than duplicating it.
- `022008c787ce4638ffea15298a06a3c73e50b5aa` — route bootstrap through the Caddy startup orchestrator.
- `c5524cfffd9fe16d54a65389ab9107404b776790` — correct Windows `where.exe` output line splitting.
- `27b734c1be6b21d4332f99cae35444c46774a18f` — add 11 startup orchestration tests.
- `7187004c53eae2acf719834de9220ac68ff137a9` — normalize isolated test root path.
- `b52e2663f5790a89a0c5f3c3f5db9cb30fa9871b` — report the actual configured ingress port in fail-closed errors.
- M2 local format commit `ece56af854ec326c30d6fc9b7936c6a07d3eb963` — `style: format Caddy startup orchestration`; pushed successfully.

M2 operator evidence:
- Prettier: PASS.
- ESLint: PASS.
- Node syntax checks for the four scoped files: PASS.
- Vitest: 2 files / 19 tests PASS (11 orchestrator tests + 8 runtime helper tests).
- `npm run mysticos:bootstrap:check`: PASS; preflight reported no services started and no files changed.
- Commit `ece56af85` push succeeded from `b52e2663f`; fetch-back confirmed changed file `caddy-ingress-bootstrap.mjs` only. The three other source/test files matched `main`; unrelated `docs/readme.md` and `release-backups/` were preserved.

### Production orchestrator reuse branch — isolated runtime evidence

The operator ran `startCaddyIngress()` from the extracted production module with an isolated test-owned Caddy 2.11.9 process:
- Test ports: ingress `25273`, upstream `25274`, Admin API `25279`.
- Harness-specific Caddyfile and Caddy storage; `skip_install_trust` was enabled.
- Listener PID discovery and fallback both resolved test-owned Caddy PID `10804`; CIM identity was `caddy.exe` with command line containing the exact harness Caddyfile.
- Admin API returned HTTP 200 and showed listener `127.0.0.1:25273`, host matcher `localhost`, reverse proxy upstream `127.0.0.1:25274`.
- Runtime markers:
  - `CADDY_ORCHESTRATOR_STATE=reused`
  - `CADDY_PRODUCTION_ORCHESTRATOR=PASS`
  - `TEST_CADDY_PID=10804`
  - `TEST_CADDY_REUSE_STATE=reused`
  - `TEST_CADDY_TLS_HTTP=200`
  - `TEST_CADDY_UPSTREAM_BODY=PASS`
  - `TEST_CADDY_SECOND_SPAWN=NOT_ATTEMPTED`
  - `CADDY_TEST_CLEANUP=PASS`
  - `HARNESS_EXIT=0`
  - `NEW_CADDY_TRUST_CERTIFICATES=0`

Conclusion: **the extracted production `startCaddyIngress()` reuse branch is runtime PASS**. An intermediate failed harness attempt was caused by its test upstream using `node:net` while treating the callback argument as an HTTP response; the corrected harness used `node:http`. The final run returned an actual HTTP 200 with the expected upstream body.

### Boundaries and next action

- Caddy helper reuse runtime: **PASS**.
- Extracted Caddy startup orchestrator reuse branch: **PASS**.
- Orchestrator spawn-new-Caddy branch runtime: **NOT YET VERIFIED** (unit tests cover its decision/spawn call and TLS wait).
- Full `bootstrap.mjs main()` startup including Vite launch: **NOT VERIFIED**. Do not run it against the active M2 Vite port 5174.
- The final harness cleanup reported no remaining test listener/process and no new CurrentUser Caddy trust certificate.
- Existing CurrentUser Caddy certificate thumbprints from the earlier failed, pre-`skip_install_trust` harness remain a separately tracked trust-store cleanup issue; do not delete without separate approval.
- No production Caddy/Vite service was started, stopped, killed, restarted or reconfigured. No GitHub Actions CI was used.
- M1 LotteryEvidenceCapture P1-A2 remains a separate workstream and **OPEN — NOT PASS — PRODUCTION BLOCKED**.

Next bounded action: exercise the extracted `startCaddyIngress()` spawn-new-Caddy branch with the same isolated ports, temporary config/storage and test-owned process cleanup. Only after that branch passes should the Caddy orchestrator be considered runtime-verified for both reuse and spawn paths; full bootstrap/Vite launch remains a separate acceptance boundary.


## M2 Environment Bootstrap — production Caddy orchestrator spawn branch runtime acceptance — 2026-12-28

### Isolated runtime evidence — operator output

The extracted production `startCaddyIngress()` module was exercised with an unused isolated ingress port and a test-owned Caddy process:
- Ingress: `127.0.0.1:25373`.
- HTTP upstream: `127.0.0.1:25374`.
- Admin API: `127.0.0.1:25379`.
- Temporary Caddyfile and isolated APPDATA/LOCALAPPDATA/XDG storage.
- Caddy global `skip_install_trust` option was enabled; no new CurrentUser Caddy root certificate was observed.

Operator-supplied output markers:
- `CADDY_SPAWN_ORCHESTRATOR=PASS`
- `CADDY_ORCHESTRATOR_STATE=started`
- `TEST_CADDY_PID=8912`
- `TEST_CADDY_SPAWN_COUNT=1`
- `TEST_CADDY_ROUTE=PASS`
- `TEST_CADDY_TLS_HTTP=200`
- `TEST_CADDY_UPSTREAM_BODY=PASS`
- Node harness `HARNESS_EXIT=0`
- Outer PowerShell post-run checks: `CADDY_TEST_CLEANUP=True`, `NEW_CADDY_TRUST_CERTIFICATES=0`.

Conclusion: **the extracted production `startCaddyIngress()` spawn-new-Caddy branch is runtime PASS**. The orchestrator called its injected `startExternal` exactly once, waited for TLS, exposed the approved localhost route/upstream, and served the expected upstream body over HTTPS.

### Cleanup marker clarification

The Node harness also printed `CADDY_TEST_CLEANUP=false` from its own final log expression. That expression used string concatenation with `||` without parentheses, so the emitted value did not represent the child process exit state reliably. The outer PowerShell verification ran after the harness returned and independently enumerated the three test listeners and Caddy processes whose command line contained the exact temporary Caddyfile; it reported `CADDY_TEST_CLEANUP=True`. No test-owned listener or matching Caddy process remained. Do not interpret the inner false string as evidence of a surviving process.

Subsequent PowerShell errors in the operator transcript occurred because status-marker output lines and the literal PowerShell prompt were submitted as commands after the harness had completed. They were not additional harness/runtime failures.

### Combined Caddy ingress runtime status

- Caddy helper reuse branch: **PASS**.
- Extracted production orchestrator reuse branch: **PASS**.
- Extracted production orchestrator spawn branch: **PASS**.
- Targeted gates for current source version: Prettier, ESLint, Node syntax and Vitest 2 files / 19 tests **PASS**; `mysticos:bootstrap:check` **PASS**.
- Full `bootstrap.mjs main()` start including Vite launcher: **NOT VERIFIED**. Do not run against the active M2 Vite port 5174.
- The temporary spawn process and ports 25373/25374/25379 were independently confirmed cleaned up. No new Caddy trust certificate was added.
- The older Caddy root certificate from a prior harness run remains in `Cert:\\CurrentUser\\Root`; do not delete either historical certificate without separate approval.
- Active production Caddy/Vite was not stopped, killed, restarted or reconfigured. No GitHub Actions CI was run.
- M1 LotteryEvidenceCapture P1-A2 remains separate and **OPEN — NOT PASS — PRODUCTION BLOCKED**.



### Full bootstrap/Vite E2E feasibility review — source-only

- `tools/excel-encryption-server/dev.mjs` starts the Excel Encryption HTTP service on a dynamically allocated loopback port with an ephemeral 32-byte service token, waits for its TCP readiness, then launches Vite with `--strictPort`. The configured Vite port comes from `MYSTICOS_VITE_PORT`.
- The current bootstrap production Caddy profile deliberately enforces ingress 5173 and Vite upstream 5174. The active M2 Vite process already owns 5174, so executing the real `bootstrap.mjs start` in this workspace is blocked before Caddy reuse is reached.
- Vite loads the repository `vite.config.ts`; its default dependency optimizer cache is under the repository's `node_modules/.vite`. Starting a second real Vite instance on an alternate port in this same working copy could share/mutate that cache while the active Vite instance is using it. Do not do this as an isolation shortcut.
- The XSMB Vite plugin reads its snapshot/status from `LOCALAPPDATA` when its endpoint is requested; it does not write these files. The Council Reality Inspection plugin can instantiate a file-backed idempotency store when its target, directory and encryption-key environment variables are configured, so any future E2E environment must explicitly sanitize these variables and redirect `LOCALAPPDATA` to a temporary directory.
- Therefore, no real `dev.mjs` or full bootstrap/Vite start was attempted. A future full E2E requires a separate workspace with an isolated `node_modules/.vite` cache and temporary/sanitized user-data paths, plus controlled ports and child-process tree ownership. Keep this boundary **NOT VERIFIED** until that dedicated environment exists.

### Next action

The two branches of the extracted Caddy ingress orchestrator are runtime-verified. Do not rerun these tests or their gates without a relevant source change. The only remaining boundary in this Caddy workstream is full `bootstrap.mjs main()` + Vite startup integration; leave it **NOT VERIFIED** while the currently active Vite owns port 5174. If future verification is required, first create a dedicated end-to-end bootstrap harness that controls the Vite launcher and Caddy runtime together on isolated ports and supplies temporary service configuration without reading or mutating production auth/SQLite/credential data. Do not use the live M2 workspace's normal start command to force the test.

## M2 Environment Bootstrap — Vite startup seam and local gate acceptance — 2026-12-28

### Source publication

The final Vite/Excel launcher sequence in `tools/environment-bootstrap/bootstrap.mjs` was extracted into the dependency-injected `bootstrap-vite-startup.mjs` seam. The production bootstrap delegates the existing sequence without changing the launcher or child-process lifecycle:

- Check the configured Vite port before starting anything.
- Resolve and verify the existing `tools/excel-encryption-server/dev.mjs` wrapper.
- Start that existing wrapper with the existing preview argument only in preview mode.
- Wait for the configured Vite port to become ready.
- Start Caddy ingress only in normal start mode, after Vite readiness.
- Return the existing launcher child handle.

Published on `main`:
- `9ce7406530c3b560118609ed087c1db0e5233498` — add the Vite startup seam.
- `a4c71d96ad5154355dcd2b837d16feb3af3e2bcd` — delegate production bootstrap to the seam.
- `4b6c1abc4b46548a114108f5a74c8ecde3b5a26c` — add six focused orchestration tests.
- `0ff32205b19391be7142d17c272e2f9e2e73f51a` — local formatting adjustment to the startup test; operator push succeeded. Commit contains only `ui/command-center/tools/environment-bootstrap/bootstrap-vite-startup.test.mjs`.

### M2 operator verification

Operator output on 2026-12-28:
- `BOOTSTRAP_VITE_STARTUP_GATES=PASS`.
- Vitest: 3 files / 25 tests PASS — Vite startup seam 6/6, Caddy ingress bootstrap 11/11, Caddy ingress runtime helper 8/8.
- `npm run mysticos:bootstrap:check`: PASS. Output explicitly states runtime/repository checks passed; Reality Proof authority, Founder Auth and optional Zalo Login are not configured and remain fail-closed/unavailable as described by the preflight; no services were started and no files were changed by check mode.
- Git commit `0ff32205b` and `git push origin main`: PASS; push advanced `main` from `4b6c1abc4` to `0ff32205b`.
- The operator's final marker confirms the scoped Prettier, ESLint, Node syntax, Vitest and bootstrap-check sequence completed successfully. Git LF→CRLF warnings were emitted during staging/commit; they did not prevent the commit or push.

### Acceptance boundary

- Vite startup orchestration seam and its unit tests: **SOURCE/GATE PASS**.
- Caddy ingress helper and extracted orchestrator reuse/spawn runtime branches: **PASS**, per the isolated runtime evidence above.
- Full production `bootstrap.mjs start` including the real `dev.mjs`, Excel service and Vite child-process tree: **NOT VERIFIED**. The active M2 Vite process owns the production upstream port 5174; do not run the normal start path in this workspace or disrupt the active Caddy/Vite services to force acceptance.
- The unit seam tests prove ordering, fail-closed behavior, preview behavior and the injected readiness/child contract. They are not a substitute for isolated full-stack E2E.
- No active production service/process, Caddyfile, port, credentials, ACL, identity, SQLite data, scheduled task or live-capture state was changed by this verification. No GitHub Actions CI was run.
- Preserve M2 local-only `docs/readme.md`, `release-backups/`, existing stashes and unrelated local data. M1 P1-A2 remains a separate workstream and **OPEN — NOT PASS — PRODUCTION BLOCKED**.

### Next action

Keep the full bootstrap/Vite integration **NOT VERIFIED** until a dedicated isolated workspace can run the real launcher with a separate Vite optimizer cache, isolated temporary user-data paths, controlled ports and test-owned child-process cleanup. Do not execute `bootstrap.mjs start` in the active M2 workspace. No further changes to the completed Vite startup seam are indicated unless new evidence exposes a defect.

## M2 Environment Bootstrap — Isolated full-stack E2E attempt 1 — 2026-12-28

### Workspace and repository checkout

- Full repository clone completed object transfer but could not check out on the Windows case-insensitive filesystem because Git found case-colliding path pairs, including deployment/README.md and deployment/readme.md, docs/README.md and docs/readme.md, mobile/README.md and mobile/readme.md, plugins/README.md and plugins/readme.md, services/README.md and services/readme.md, and tests/README.md and tests/readme.md. Git stderr explicitly reported: clone succeeded, checkout failed.
- Sparse checkout restricted to ui/command-center succeeded in the retained temporary workspace: TEMP_MAIN_CHECKOUT=PASS, WINDOWS_CASE_COLLISION_BYPASS=PASS, SPARSE_COMMAND_CENTER_CHECKOUT=PASS.
- Workspace: C:\Users\PC\AppData\Local\Temp\MysticOS-Bootstrap-E2E-34e8bb78235045ae97f2c5e0fb9200d7
- Application root: repo-sparse\ui\command-center. No case-distinct paths in the repository were renamed or modified.

### Isolated E2E attempt 1 — operator evidence

- Dependency installation: ISOLATED_NPM_CI=PASS.
- The real bootstrap.mjs start entrypoint passed runtime/repository checks on Node 24.18.0 and npm 11.16.0, then logged that it was starting the existing Excel service and Vite launcher.
- Excel password service readiness: FAIL. The dev.mjs launcher reported: Excel password service stopped before becoming ready. Its child-process output ended with the Node.js v24.18.0 banner and did not include a diagnostic stack trace identifying the underlying termination cause.
- Vite readiness / HTTP 200: NOT VERIFIED. The Excel service did not reach TCP readiness, so dev.mjs did not advance to starting Vite. Bootstrap then logged that the Vite development server exited before becoming ready.
- The bootstrap process reported an unexpected launcher exit and blocked. The operator's wrapper showed BOOTSTRAP_EXITED_CODE_ with an empty exit-code suffix; use the explicit bootstrap stderr messages above as the reliable failure evidence.
- Test-owned process cleanup: E2E_PROCESS_TREE_CLEANUP=PASS.
- Overall isolated full-stack E2E: FAIL. This attempt is not a PASS for Bootstrap + Excel + Vite integration.

### Scope and safety

- The sparse checkout and npm dependencies are isolated under the temporary workspace. The E2E was run with temporary LOCALAPPDATA, APPDATA, TEMP/TMP and npm cache paths, and without the temporary checkout's Caddyfile. Caddy integration was therefore intentionally skipped.
- Existing Caddy orchestrator reuse/spawn runtime branches remain independently PASS as recorded in the preceding Caddy checkpoint. They are not evidence that full Bootstrap + Excel + Vite passed.
- No evidence indicates that the active M2 Caddy/Vite services, production ports, production Caddyfile, credentials, ACLs, identity, SQLite data, scheduled tasks or live-capture state were changed by this attempt. The test-owned process tree cleanup marker passed.
- M2 local-only docs/readme.md, release-backups/, existing stashes and unrelated local state remain protected. M1 P1-A2 remains separate and OPEN — NOT PASS — PRODUCTION BLOCKED.

### Next action

- Diagnose the Excel child-process termination from the isolated workspace before changing source. Preserve the workspace and inspect the complete bootstrap.stdout.log and bootstrap.stderr.log, plus independently reproduce the exact child command from dev.mjs in that same isolated environment while capturing its exit code and stdout/stderr separately. Keep the environment isolated and do not expose the ephemeral service token.
- Inspect whether the Excel service entrypoint fails during module loading, officecrypto-tool loading, local-service health import, environment validation or loopback listen. Do not assume a cause from the lone Node.js version banner; the current evidence does not identify it.
- Do not modify production Caddy/Vite, change ports 5173/5174/2019, change credentials/ACL/identity/SQLite state, or alter the approved Caddy profile. Do not rerun the full E2E until the Excel failure is understood.
- Keep Excel service readiness and Vite HTTP acceptance **FAIL / NOT VERIFIED** until the failure is resolved and a new isolated run provides explicit PASS markers for Bootstrap start, Excel TCP readiness, Vite HTTP 200 and process cleanup.

## M2 Environment Bootstrap — isolated full-stack E2E acceptance — 2026-12-28

### Fresh source and dependency verification

- Fresh sparse checkout from GitHub `main`: **PASS**.
- Exact checked-out HEAD: `7bd8c45ba02bf2e1ae8846094d5cedeb21165a80`.
- Lockfile contains workspace `tools/excel-encryption-server` and `officecrypto-tool@0.0.19`: **PASS**.
- Fresh `npm ci`: **PASS**, 445 packages installed.
- `require.resolve('officecrypto-tool')`: **PASS**.
- Workspace dependency tree confirms `mysticos-excel-encryption-service -> officecrypto-tool@0.0.19`: **PASS**.
- Windows checkout initially reported long-path failures for three deeply nested source files. The isolated repository was configured with local `core.longpaths=true`; the three exact paths were restored from HEAD and verified present. No case-distinct README files were renamed.

### Full bootstrap runtime acceptance — operator evidence

The operator ran the real `tools/environment-bootstrap/bootstrap.mjs` entrypoint in the fresh isolated checkout:

- Runtime: Node 24.18.0, npm 11.16.0.
- Bootstrap preflight: **PASS**. Output explicitly states Reality Proof authority is unconfigured and remains fail-closed; Founder Auth and optional Zalo Login are unconfigured and unavailable.
- Vite HTTP: **PASS**, HTTP 200 on isolated port `25174`.
- Excel Encryption service readiness: **PASS**, `/_ops/ready` returned `{"status":"ready"}` on dynamically allocated loopback port `59226`.
- Overall marker: `BOOTSTRAP_E2E=PASS`.
- Test-owned process-tree cleanup: `E2E_PROCESS_TREE_CLEANUP=COMPLETE`.

### Scope and safety

- This is isolated full Bootstrap + Excel Encryption + Vite runtime evidence; it supersedes the earlier isolated E2E attempt 1 failure for the same acceptance boundary.
- The isolated checkout omitted the production Caddyfile; therefore this run did not exercise the integrated Caddy ingress path. Caddy orchestrator reuse and spawn branches remain independently runtime **PASS** as documented above.
- The active M2 production Caddy/Vite processes, production ports, production Caddyfile, credentials, ACLs, identity, SQLite data, scheduled tasks and live-capture state were not changed.
- The test-owned process tree was cleaned up. No GitHub Actions CI was run.
- M1 LotteryEvidenceCapture P1-A2 remains separate and **OPEN — NOT PASS — PRODUCTION BLOCKED**.

### Current conclusion and next action

- Excel dependency lock/install: **PASS**.
- Full isolated Bootstrap + Excel + Vite startup and readiness: **PASS**.
- Caddy integrated into the same full-stack run: **NOT VERIFIED**; standalone Caddy orchestrator reuse/spawn runtime branches: **PASS**.
- No further source change is indicated by this E2E result. The next bounded task is to verify the current `main` documentation state and preserve this checkpoint; do not rerun the completed E2E or gates absent a relevant source change.

## M2 Zalo Auth — isolated test acceptance — 2026-12-28

### Isolated source and dependency verification

- Workspace: `%LOCALAPPDATA%\\Temp\\MysticOS-Zalo-Isolated-83d648a2e9814ca390194429147ea35f\\repo\\ui\\command-center`.
- Source branch: `main`; exact tested HEAD: `847924336ea169c4635ed291acfd8fe7540a0772`.
- Isolated `npm ci`: **PASS**. The npm install completed when invoked through `cmd.exe` with stdout/stderr redirected to a log. The preceding PowerShell native-stderr interruption was not an npm install failure.
- The production M2 `node_modules` was not modified. An earlier `npm ci` attempt in the active M2 workspace failed with `EPERM unlink` on the native Rolldown binding while runtime Node processes were active; no active services were stopped or changed.

### Zalo Auth test evidence — operator output

Command: `npm run test:zalo-auth`.

- Test files: **11 passed / 11 total**.
- Tests: **90 passed / 90 total**.
- Duration: **23.61s**.
- `FounderZaloStepUp.process.integration.test.ts`: PASS; verifies Zalo step-up and Founder service nonce replay rejection across an OS-process restart.
- `health.integration.test.ts`: PASS; verifies local readiness with synthetic configuration, temporary SQLite store and OAuth handler initialization.
- Operator markers: `ISOLATED_NPM_CI=PASS`, `ZALO_AUTH_TESTS=PASS`.
- Tested commit: `847924336ea169c4635ed291acfd8fe7540a0772`.

### Acceptance boundary and next action

- Zalo Auth source-level targeted suite and isolated integration tests: **PASS** at the exact commit above.
- This does not establish production OAuth readiness. Production App ID/secret, exact HTTPS callback, allowed origins, trusted proxy addresses, TLS termination and actual service identity/ACL deployment remain **NOT VERIFIED / NOT CONFIGURED** until separately evidenced.
- Zalo↔Founder account-linking production enablement remains **NOT APPROVED**; do not enable it or broaden Founder capabilities based on this test result.
- No source code, credentials, ACLs, service configuration, SQLite production data, active M2 processes or ports were changed for this test. No GitHub Actions CI was run.
- Next bounded action: inspect the current Zalo staging/production runbook and configuration contract on `main`; produce a read-only deployment readiness checklist that separates operator-provided configuration evidence from code/test evidence. Do not provision credentials or enable production linking without explicit approval.


## M2 Founder/Zalo production ESM and WinSW package verification — 2026-12-28

### Production ESM artifact evidence — isolated workspace

- Workspace: `%LOCALAPPDATA%\\Temp\\MysticOS-WinSW-6c835f3f76054e8f901f5ce64733fd04\\repo\\ui\\command-center`; source HEAD at test time: `93f346f`.
- TypeScript production ESM compilation for Founder Auth and Zalo Auth: **PASS**.
- `node --check` for both emitted entrypoints: **PASS**.
- Emitted artifact: `dist/auth-services`; 28 JavaScript files.
- Import closure scan: **PASS**, 0 external runtime imports; all relative imports resolved to emitted files.
- Runtime acceptance from emitted JavaScript (not tsx): Founder and Zalo each returned `/_ops/live` and `/_ops/ready` with HTTP 200 using synthetic-only configuration and temporary SQLite/credential files. Both test processes exited and temporary data was cleaned: **PASS**.
- This verifies isolated Node 24.18 ESM startup and local readiness only. It does not verify WinSW service-session signaling, production secrets, service accounts, ACLs, shared Founder/Zalo step-up, or production OAuth.

### WinSW v2.15.0 package evidence

- Downloaded official release NUPKG and verified SHA-256: `98e240169dcfe1a918fb19c0aa31e8eecef32c0df09d7a7112cc2b349ce8d09e`: **PASS**.
- Extracted `lib/net462-full/WinSW.NET462.exe`: **PRESENT**.
- File version: `2.15.0.0`; product version: `2.15.0+944f999ca21ead4f0268f2934c6a704701565bba`.
- Extracted executable Authenticode status: `NotSigned`; no signer certificate. The upstream GitHub release identifies commit `944f999` as verified/signed and publishes the same NUPKG digest. Package digest match establishes consistency with the pinned release asset; it is not an Authenticode signature on the executable.
- The binary was extracted and metadata-inspected only; no WinSW command was executed and no service was installed.

### Remaining blockers

- WinSW v2 stop behavior in an actual Windows service session remains **NOT VERIFIED**. Its documented default Ctrl+C wait is 15 seconds before forced termination. The Node harness's SIGTERM cleanup is not evidence that WinSW delivers the expected signal or that SQLite handles close gracefully under SCM stop.
- No staging SCM install, service account provisioning, secret bootstrap, service XML, ACL changes, or production activation is authorized or performed.
- Existing two-service architecture remains locked: separate Founder and Zalo Windows services, each with its own dedicated local service account and independent data/secret/ACL/lifecycle boundary.
- Production OAuth credentials/callback/TLS/proxy, Founder↔Zalo step-up and account linking remain unconfigured or unapproved. No GitHub Actions CI was run.

Next bounded action: design an isolated WinSW service-session stop test plan and obtain explicit authorization before registering even temporary SCM services. Keep manifest `installAuthorized=false` and `productionActivationAuthorized=false`.


## M2 isolated WinSW SCM stop acceptance — 2026-12-28

The separately authorized temporary Windows service-session probe completed both stop paths with WinSW 2.15.0 (.NET Framework binary, pinned NUPKG digest recorded above). This is wrapper/SCM mechanics evidence only; it is not Founder/Zalo production service acceptance.

- **Graceful Ctrl+C path: PASS.** The Node probe received the stop signal, closed its HTTP listener, logged graceful exit, and exited in **1.02 seconds** (WINSW_CTRL_C_GRACEFUL=PASS).
- **Timeout/forced-termination path: PASS.** The corrected retry waited for the Node READY marker before requesting SCM stop. Node logged SIGINT_RECEIVED and SIGINT_INTENTIONALLY_IGNORED; WinSW logged Process <pid> terminated followed by Finished. XML specified <stoptimeout>5sec</stoptimeout>. Measured stop duration was **5.55 seconds** (WINSW_TIMEOUT_READY=PASS, WINSW_TIMEOUT_CTRL_C_IGNORED=PASS, WINSW_TIMEOUT_FORCE_KILL=PASS).
- **Retry service cleanup: PASS.** The temporary retry service was uninstalled; its Node PID was confirmed absent. Retry evidence directory was retained at C:\ProgramData\MysticOS-WinSW-Probe-268f70f891d7\retry-de3a1954.
- The initial timeout attempt was not used as acceptance evidence: the harness requested stop before confirming Node readiness, producing an empty Node log and an inconclusive first cleanup. A subsequent diagnostic found no matching service or probe process, but its original probe folder and logs remained on disk at C:\ProgramData\MysticOS-WinSW-Probe-268f70f891d7.

### Scope and remaining gates

This confirms WinSW v2.15.0 can deliver Ctrl+C to a Node console child in the tested isolated Windows service session, wait for graceful exit, and force-terminate a child that deliberately ignores Ctrl+C after the configured timeout. It does **not** verify the Founder/Zalo dedicated local service accounts, DPAPI secret bootstrap, production XML, service-specific ACLs, SQLite shutdown/backup behavior, independent recovery policy, live OAuth, or production account linking. No Founder/Zalo production service, account, credential, database, ACL, Caddy/Vite process, or port was changed. Keep installAuthorized=false and productionActivationAuthorized=false; no GitHub Actions CI was run.

Next bounded work: review/approve the per-service secret bootstrap and deployment identities/ACLs before preparing any Founder/Zalo staging service definitions. Preserve the two-independent-service architecture.


## M2 Founder/Zalo DPAPI bootstrap design checkpoint — 2026-12-28

- New source-grounded specification: `ui/command-center/docs/WINDOWS_SERVICE_SECRET_BOOTSTRAP_DESIGN.md`.
- Recommended candidate: .NET Framework console bootstrap host as WinSW's direct child; machine-DPAPI protected per-service payload; separate Founder/Zalo secret directories and strict service-SID DACLs; minimal child environment to Node ESM; no secrets in XML, argv, global environment, plaintext file, or logs.
- Source distinctions recorded: Founder credential file contains a verifier record and remains its own ACL-protected object; Zalo App Secret is used as HKDF input; optional step-up signing/service keys are separate values and copied to both payloads only when that feature is enabled.
- LocalMachine DPAPI is not service-SID encryption: Microsoft documents any process on the computer can unprotect it. DACL is mandatory; SYSTEM and local Administrators are trusted recovery principals. CurrentUser scope awaits service-profile/password-rotation validation.
- WinSW process-tree audit and M2 v3.1 evidence reject the earlier child-first candidate. With `stopparentprocessfirst=false`, WinSW terminated a console-associated descendant before Node; Node then failed to attach to the console and was force-killed without SIGINT. The corrected v3.2 candidate uses `stopparentprocessfirst=true` so the shared console receives Ctrl+C before descendant traversal; host deferral is checked in the service stdout log. Corrected nested SCM/SQLite acceptance remains pending.
- This is a design checkpoint, not an approval. No host source, service account, secret, DPAPI payload, ACL, service XML, database, or production process was created or modified. Manifest authorization flags remain false.

Next bounded action: implement/build the host only in an isolated workspace after the design and threat-model choices are approved; validate synthetic DPAPI payloads, cross-service read denial, minimal environment, and the nested WinSW→host→Node graceful/timeout lifecycle before any staging installation.


## M2 nested Auth Bootstrap v3.1 failure and v3.2 correction — 2026-12-28

- v3.1 basic DPAPI/environment/path smoke: **PASS**. Nested service under `NT AUTHORITY\LocalService` installed, started, stopped, and uninstalled, but the graceful gate failed.
- Node reached READY, verified the synthetic App Secret and absence of the parent sentinel, and opened SQLite WAL. On SCM stop, WinSW enumerated PID 13280 before Node PID 2356, terminated PID 13280, then failed to attach to Node's console ("No process is on the other end of the pipe") and forcibly terminated Node. No SIGINT, HTTP close, WAL checkpoint, or SQLite close marker was produced. The service was uninstalled; evidence remains under `C:/ProgramData/MysticOS-AuthBootstrap-Nested-8a2cfcd3db/`.
- The v3.1 harness also searched for `BOOTSTRAP_CTRL_C_DEFERRED` in the wrapper debug log rather than the service stdout log. The corrected harness reads the WinSW `.out.log` for that marker.
- v3.2 candidate sets `<stopparentprocessfirst>true</stopparentprocessfirst>`, consistent with WinSW's default parent-first shared-console signal path. The host is expected to defer its own Ctrl+C while Node handles the same event and closes HTTP/SQLite; the host then exits. This is a revised hypothesis requiring M2 SCM retest, not an acceptance result.
- DPAPI smoke is green, but dedicated Founder/Zalo accounts, cross-account ACL denial, nested graceful SQLite close, timeout child cleanup, and no-orphan checks remain open. No production service/account/secret/ACL/data or active service was changed; manifest authorization flags remain false.


## M2 nested WinSW → bootstrap host → Node SCM acceptance — 2026-12-28 11:28 +07:00

The corrected v3.3 isolated nested process-tree test is **PASS**. The v3.2 timeout branch was also fully reconciled from retained evidence before cleanup: Node logged `APP_SECRET_CHECK=PASS`, `PARENT_SENTINEL=ABSENT`, `SIGINT_RECEIVED`, and `SIGINT_IGNORED`; WinSW terminated the host and Node; post-kill SQLite recovery passed. The exact stopped v3.2 timeout test service was uninstalled; its evidence directory was retained.

v3.3 results on M2:
- Test identity: `NT AUTHORITY\LocalService` (test-only); Founder/Zalo production dedicated service accounts: **NOT TESTED**.
- Graceful branch: `Graceful_NESTED_SCM_PASS=PASS`, `Graceful_STOP_ELAPSED_SEC=1.33`, `Graceful_SQLITE_RECOVERY=PASS`, `Graceful_SERVICE_UNINSTALL=PASS`.
- Timeout branch: `Timeout_NESTED_SCM_PASS=PASS`, `Timeout_STOP_ELAPSED_SEC=5.87`, `Timeout_SQLITE_RECOVERY=PASS`, `Timeout_SERVICE_UNINSTALL=PASS`.
- Aggregate: `NESTED_SCM_GRACEFUL_SQLITE_CLOSE=PASS`, `NESTED_SCM_TIMEOUT_FORCE_KILL=PASS`, `NESTED_SCM_NO_ORPHAN_PROCESS=PASS`, `NESTED_SCM_ALL_TESTS=PASS`.
- Both v3.3 test services reached SCM `Stopped` before exact-service uninstall. Evidence roots retained under `C:\ProgramData\MysticOS-AuthBootstrap-Nested-ebb511702e\{Graceful,Timeout}`.

This closes only the nested process-tree mechanics gate for the isolated LocalService test identity. It does not prove actual Founder/Zalo service-account token/SID behavior, cross-service ACL denial, real secret provisioning, production SQLite/data ACLs, backup/restore, rotation, or production readiness. The two-service/two-dedicated-account architecture remains unchanged. No production service, account, secret, ACL, Caddy/Vite, or manifest activation setting was changed; manifest authorization flags remain false. Next: continue isolated, source-backed acceptance for actual service-account/DACL behavior only after its separately authorized provisioning boundary is satisfied.

## M2 dedicated Founder/Zalo service-account provisioning and DACL probe checkpoint — 2026-12-28 11:44 +07:00

### Completed with explicit operator approval

- Created local service account `MysticOSFounderSvc`; observed SID `S-1-5-21-3057113196-2164262938-3280137893-1022`; Enabled=True; not a member of local Administrators.
- Created local service account `MysticOSZaloSvc`; observed SID `S-1-5-21-3057113196-2164262938-3280137893-1023`; Enabled=True; not a member of local Administrators.
- Granted `SeServiceLogonRight` to each account. The corrected LSA policy-open request succeeded; both account right-grant markers were reported PASS.
- Operator separately authorized temporary, synthetic-only SCM probe services under those two accounts, including exact cleanup. This authorization does not extend to production service installation, production data/ACL changes, real secret provisioning, or production activation.
- Read-only prerequisite inventory confirmed both account SIDs and located WinSW .NET Framework executable at `%TEMP%\MysticOS-WinSW-Verify\package\lib\net462-full\WinSW.NET462.exe`. No pre-existing matching probe service was found.

### Probe execution status — NOT RUN

The full PowerShell probe script was rejected by the PowerShell parser at the interpolation `"$serviceName:..."` in its cleanup catch block (invalid variable reference before the colon). Parse-time rejection means none of that submitted script's statements executed; no probe service was installed or started by that attempt, and no probe DACL result exists.

Review also identified a second defect in the submitted script: the report path was placed directly under `Results`, while the ACL grants write access only to the role-specific `Results\Founder` / `Results\Zalo` directory. The report path must be corrected to the role-specific directory. The service binary command line must quote path-valued arguments containing spaces. These corrections have not yet been applied to a complete, verified script artifact.

### Current security and production boundary

- Dedicated local identities and service-logon rights now exist on M2. This is a real host configuration change explicitly approved by the operator; do not describe the host as unchanged.
- No production service was installed/started/reconfigured. No real secret or DPAPI payload was provisioned. No production database, production ACL, Caddy/Vite process, or manifest authorization flag was changed.
- Nested WinSW → bootstrap host → Node lifecycle mechanics remain PASS only under test identity `NT AUTHORITY\LocalService` (v3.3); they have not been re-run under either dedicated account.
- Dedicated-account SID/DACL isolation, cross-service denial, Founder private-file isolation, Zalo DB/WAL/SHM access, and read-only Founder identity-registry access remain **NOT TESTED**.
- Manifest `installAuthorized=false` and `productionActivationAuthorized=false` remain unchanged.

### Next bounded action

Prepare and inspect a complete corrected synthetic-only PowerShell probe script before execution. It must use the verified account SIDs, place each report inside its role-specific writable result directory, quote all path-bearing SCM arguments, and correct the PowerShell interpolation. Then execute only the two explicitly authorized temporary probes, verify their actual token SIDs and all allow/deny assertions, wait for SCM Stopped, delete only the exact created temporary services, and retain the synthetic evidence directory. Do not create production services or modify production ACL/data/secret state.
<!-- P1-A2-M1-TOKEN-POLICY-CLASSIFICATION-2026-12-28 -->
## P1-A2 M1 Worker token policy classification checkpoint — 2026-12-28 16:02 +07:00

### Source change and verification

- Direct main commit: 1bbd1af0abc3741478299dc1f5446e3cccff3b59.
- WindowsWorkerTokenProvider.cs blob SHA: 061bcdff8ea2340dfd4826939486880fd2bb6f0b.
- The validator now classifies Worker identity, primary group, authorization groups, the four observed M1 context SIDs, the single logon SID, and the single integrity SID independently. Unknown and duplicate SIDs continue to fail closed.
- The authorization allowlist remains exactly Everyone, Batch, Authenticated Users, Local account and BUILTIN\Users. The restricting SID set remains exactly Worker SID plus BUILTIN\Users. Privilege allowlist and Medium-integrity requirement are unchanged.
- Exact observed M1 token attributes are enforced: ordinary enabled/context/primary groups 0x00000007, logon SID 0xC0000007, and Medium integrity SID 0x00000060. The integrity SID must also match TokenIntegrityLevel.
- Synthetic smoke now includes all 12 observed Worker TokenGroups entries and negative cases for missing/unknown context SID, bad group attributes, duplicate/missing integrity SID, malformed/multiple logon SID, and Administrator membership.

### M1 results supplied by operator

- Source synchronization matched the verified baseline and preserved a local backup: WORKER_TOKEN_SOURCE_SYNC=PASS.
- Release build: PASS, 0 warnings, 0 errors.
- WORKER_TOKEN_AUTHORIZATION_GROUPS=PASS.
- WORKER_TOKEN_CONTEXT_GROUPS=PASS.
- WORKER_TOKEN_LOGON_SID=PASS.
- WORKER_TOKEN_INTEGRITY_GROUP=PASS.
- WORKER_TOKEN_RESTRICTING_SIDS_EXACT=PASS.
- WORKER_TOKEN_PRIVILEGE_ALLOWLIST=PASS.
- WORKER_TOKEN_MEDIUM_INTEGRITY=PASS.
- Supervisor state after the test: Stopped.

### Security and acceptance boundary

The earlier real Supervisor-context token-only attempt failed closed on S-1-2-1. The updated implementation has not yet been tested against a newly acquired real Worker token. This checkpoint proves source synchronization, Release compilation and synthetic policy behavior only; it does not prove real token acquisition, restricted-token creation, Worker process launch, Node readiness, pipe relay, graceful drain or capture.

The read-only DACL audit inspected 278 objects in Data, Supervisor, Trust, Config and ReleaseSigning; it found zero ACEs for S-1-2-0, S-1-2-1, S-1-5-15 or S-1-5-64-10, with zero ACL read errors. This is scoped evidence only, not a global access-check proof. S-1-5-15 remains unexplained against the confirmed WORKGROUP / not joined device state, even though its observed token entry is now separately classified and constrained by exact SID and attributes.

No authorization allowlist or restricting SID expansion, account/group/user-right change, credential/ACL change, Worker process, Node launch or capture occurred. Supervisor remains Stopped. Obtain separate explicit approval before another real token-only service diagnostic; Worker launch and live capture require their own approvals. P1-A2 remains OPEN — NOT PASS — PRODUCTION BLOCKED.
<!-- P1-A2-M1-REAL-WORKER-TOKEN-ONLY-PASS-2026-12-28 -->
## P1-A2 M1 real Worker token-only acquisition — PASS — 2026-12-28

This checkpoint supersedes the prior real-token failure as the latest execution result; the historical failure remains preserved above.

### Runtime evidence supplied by operator

- Source under test: main commit 1bbd1af0abc3741478299dc1f5446e3cccff3b59; WindowsWorkerTokenProvider.cs blob 061bcdff8ea2340dfd4826939486880fd2bb6f0b.
- WORKER_TOKEN_DIAGNOSTIC_PRIMARY_GROUP_SID=S-1-5-21-3186558592-541748550-4220945294-513.
- WORKER_TOKEN_SESSION_ID=0; WORKER_TOKEN_AUTHENTICATION_ID=0x00000000006B7959.
- TokenGroups count 12: primary group RID 513; Everyone; BUILTIN\Users; Batch; Console Logon; Authenticated Users; This Organization; Local account; Local; one logon SID S-1-5-5-0-7043416 (0xC0000007); NTLM Authentication; Medium integrity S-1-16-8192 (0x00000060).
- WORKER_CREDENTIAL_DPAPI_READ=PASS and WORKER_LOGON_BATCH=PASS.
- WORKER_TOKEN_GROUP_POLICY=PASS; WORKER_TOKEN_RESTRICTED_SID_POLICY=PASS; WORKER_TOKEN_PRIVILEGE_POLICY=PASS; WORKER_TOKEN_INTEGRITY_POLICY=PASS.
- WORKER_TOKEN_HANDLE_CLOSED=PASS; WORKER_TOKEN_ONLY_PROBE=PASS; REAL_WORKER_TOKEN_ONLY_PROBE=PASS.
- The one-shot diagnostic returned the service to Stopped. Operator output: SUPERVISOR_FINAL_STATE=Stopped. Start-Service reported an error consistent with the intentional one-shot service exit; the service completed the diagnostic and stopped itself.

### What this closes

The updated source successfully performed DPAPI credential read, LOGON32_LOGON_BATCH authentication, actual Worker TokenUser/TokenGroups validation, CreateRestrictedToken with the exact Worker SID + BUILTIN\Users restricting SID set, privilege removal/validation, Medium integrity assignment/validation, and restricted-token handle disposal. This closes the real Worker token acquisition/validation gate on M1.

### What remains open

No Worker process was created; Node was not launched; no WorkerCommand/publication/control pipe, READY relay, graceful STOP or capture was exercised. The unexplained provenance of S-1-5-15 remains an investigation item even though its exact observed token SID/attributes are now separately classified. No authorization allowlist or restricting SID expansion, account/group/user-right change, credential/ACL change or service configuration change occurred.

Next boundary requires separate approval: Worker process launch and broker lifecycle test. Live lottery/XOSOMB capture requires its own explicit authorization. Supervisor remains Stopped. P1-A2 is still OPEN — NOT FULL PRODUCTION ACCEPTANCE — PRODUCTION BLOCKED.

## M1 native broker follow-up — repository and runtime checkpoint — 2026-12-28

### Repository normalization completed

- GitHub main removed the six duplicate lowercase paths deployment/readme.md, docs/readme.md, mobile/readme.md, plugins/readme.md, services/readme.md, and tests/readme.md; each directory now contains only its canonical uppercase README.md.
- Uppercase README blob hashes were preserved. The original six lowercase files remain in the local backup F:/MysticOS-D-Backup/README-case-recovery-20261228-171333.
- M1 local branch synchronized to 6d02d8fe850a8f4aca89d2c016e2f12fb3348355; the operator's final read-only evidence showed git diff-files --quiet exit 0, empty numstat and empty git status --short. Repository/worktree synchronization was reported PASS. This is a source-workspace checkpoint, not a P1-A2 acceptance result.

### M1 runtime evidence

- MysticOSSupervisor: Stopped, Manual, service account NT SERVICE\\MysticOSSupervisor, PID 0, exit code 5 from the previously failed attempt.
- The configured executable path did not resolve to an existing file (SERVICE_BINARY_EXISTS=False); binary hash/version are therefore NOT AVAILABLE.
- NODE_PROCESS_COUNT=0.
- The retained startup diagnostic is timestamped 2026-12-28T09:31:54.2662374+00:00, stage worker-launch, and records Win32 error 5 when VerifyProcessToken calls OpenProcessToken(..., TOKEN_QUERY, ...) on the suspended Worker.
- The process query filtered by ParentProcessId 0 and returned System Idle Process and System; these do not represent actual children of a service with PID 0.
- No new Worker/Node launch, service start, ACL change, credential operation or capture occurred in this audit.

### Source-level response to the launch failure

The native code correction is included in the associated direct-main broker follow-up commit. It validates the retained Worker primary-token handle rather than reopening the child process token, keeps exact token policy and Job containment, validates PID/process-creation identity on both worker pipes, and impersonates only after reading the first bounded frame. The initial Worker READY frame is carried into strict broker READY validation. This is a source change; M1 runtime path has not yet been retested.

### Remaining gates / next action

1. Synchronize the updated main source and complete a native Release compile plus non-launch frame/token/control smokes.
2. Inspect the configured service image path and signed deployment-artifact availability read-only. Do not install/copy a binary or reconfigure the service without separate approval.
3. Obtain separate explicit authorization before the next Worker process/Node launch acceptance. Live capture requires a distinct authorization.

P1-A2 remains OPEN — NOT PASS — PRODUCTION BLOCKED.


<!-- P1-A2-M1-WORKER-EXIT-DIAGNOSTICS-2026-12-28 -->
## P1-A2 M1 Worker startup-exit diagnostics — 2026-12-28

### Runtime evidence supplied by operator

- The one-time Supervisor/Worker launch was attempted after explicit approval. Supervisor returned to `Stopped`; no Node process remained.
- Process-incarnation journal recorded Worker PID 5392, launch generation 2, as `process-admitted`.
- The subsequent `worker-command-authenticated-connect` stage ended in a 30-second timeout. There was no evidence of WorkerCommand authentication or READY validation.
- A separate earlier generation 1 had no `process-admitted` event and was recovered after its Job Object owner exited.
- Read-only ACL inspection found an inherited `NT AUTHORITY\\Authenticated Users: Modify` grant on `F:\\` that propagates through the deployment directory to `dist\\lottery-capture-worker\\worker.mjs`. This is a deployment-artifact integrity risk; no ACL was changed.

### Source change on main

- The Supervisor now waits for the admitted Worker process handle concurrently with the WorkerCommand connection and reports the exact process ID, creation FILETIME and exit code if the Worker exits before connecting.
- A genuine command-pipe timeout now records the same process-incarnation identifiers and the timeout bound.
- The process-exit monitor is also included in the READY-validation and steady-state races, so early Worker termination is surfaced rather than inferred from a pipe timeout.
- `WindowsJobSession.WaitForProcessExitAndGetExitCode` obtains the exit code from the retained process handle after the handle is signaled. The native `--windows-job-smoke` path includes a known-exit-code assertion.
- This instrumentation does not alter token policy, pipe ACLs, account/credentials, deployment ACLs, trust files, artifact paths or capture behavior.

### Verification and boundary

- Source commit: pending local Release build and non-service smoke verification.
- The M1 WorkerCommand/READY runtime acceptance remains **NOT PASS**. The previous one-time launch authorization has been consumed; do not start the service again without fresh explicit approval.
- Do not repair the inherited deployment ACL by changing `F:\\` globally. A separately approved, scoped deployment-root remediation and effective-access proof are required.
- P1-A2 remains **OPEN — NOT PASS — PRODUCTION BLOCKED**. No capture was run.


### M1 source-smoke correction — 2026-12-28

- Operator ran the new source gates after syncing commit `ae21f5647d57ffe43659d6b4a0e9c094c1658109`.
- `MAIN_SYNC=PASS` and `SUPERVISOR_RELEASE_BUILD=PASS` (0 warnings, 0 errors).
- The first `--windows-job-smoke` invocation failed at the pre-existing retained-process reconciliation assertion. Inspection proved the new exit-code probe had been inserted into the original smoke's journal/session, incrementing its launch generation and admitted-process count before the existing exact-count assertion.
- Correction: run the known-exit-code probe in an independent temporary incarnation journal and Job Object session, then clean up only that exact journal in the existing smoke finally block. The original containment/crash-recovery journal remains unchanged by the new probe.
- This is a test-isolation correction only. No service, production Worker, ACL, credential or deployment artifact was touched. Re-run Release build and the two non-service smoke commands; all smoke gates remain pending.


<!-- P1-A2-M1-WORKER-EXIT-DIAGNOSTICS-GATES-2026-12-28 -->
## P1-A2 M1 Worker exit diagnostics — source gates PASS — 2026-12-28

### Operator-supplied M1 verification

After fast-forward synchronization to the updated `main` and Release build, the operator's targeted gate script reached its final PASS marker. The script would stop on any sync/build/smoke failure and also verifies that `MysticOSSupervisor` remains Stopped.

Exact supplied results:

- `WINDOWS_JOB_PROCESS_EXIT_CODE_OBSERVATION=PASS`
- `WINDOWS_JOB_OBJECT_ASSIGNMENT=PASS`
- `WINDOWS_JOB_TERMINATION_OBSERVED=PASS`
- `WINDOWS_PROCESS_HANDLE_IDENTITY=PASS`
- `WINDOWS_JOB_CRASH_RECOVERY=PASS`
- `WINDOWS_JOB_SMOKE=PASS`
- `WORKER_COMMAND_INITIAL_READY_FRAME_PARSE=PASS`
- `WORKER_COMMAND_INITIAL_READY_FRAME_TRAILING_DATA=PASS`
- `WORKER_COMMAND_INITIAL_READY_FRAME_TRUNCATION=PASS`
- `WORKER_COMMAND_INITIAL_READY_FRAME_LIMIT=PASS`
- `P1_A2_WORKER_EXIT_DIAGNOSTIC_SOURCE_GATES=PASS`

### Interpretation and boundary

- The isolated known-exit-code probe verifies that the retained process handle reports the expected child exit code without changing the original Job Object smoke journal's launch/process counts.
- The source now distinguishes a Worker process exit before WorkerCommand connection from a true command-pipe connection timeout and records PID, process creation FILETIME and exit code where available. The same retained process-exit monitor participates in startup READY and steady-state completion races.
- These are source/build/synthetic Job Object and frame-parser gates. They do not establish a successful production Worker launch, authenticated live pipe connection, READY acceptance, graceful service drain or capture.
- The operator's gate script confirmed `MysticOSSupervisor` remained `Stopped`; no production Worker or capture was run.
- The inherited `Authenticated Users: Modify` deployment-root ACL risk remains unresolved and unchanged. Do not repair it globally at `F:\\`; deployment-root remediation requires a separately approved scope and effective-access verification.
- P1-A2 remains **OPEN — NOT PASS — PRODUCTION BLOCKED**. The previous one-time production launch approval has been consumed; another launch requires fresh explicit authorization.


<!-- P1-A2-M1-WORKER-DEPLOYMENT-ACL-SCOPE-2026-12-28 -->
## P1-A2 M1 Worker deployment ACL scope — read-only audit — 2026-12-28

### Operator-supplied evidence

- Target subtree: `F:\\MysticOS-D-Backup\\MysticOS-Máy 1\\ui\\command-center\\dist\\lottery-capture-worker`.
- Parent `dist` DACL is unprotected and contains inherited `NT AUTHORITY\\Authenticated Users: Modify, Synchronize`; the operator's decoded access-mask check reports `DeleteSubdirectoriesAndFiles=False` for that parent ACE.
- All 8 objects in the Worker subtree (root, `evidence` directory and 6 files) are non-reparse-point objects.
- All 8 objects currently have unprotected DACLs and zero explicit ACEs. Their current broad grants arrive through inheritance.
- Worker subtree owner: root `ADMIN\\Admin`; evidence directory and files `BUILTIN\\Administrators`. No ownership changes were performed.
- Authenticated Users Allow ACE inventory count across the subtree: 10 (two inherited entries on each of the two directories, one inherited entry on each of six files).
- `WORKER_MANIFEST_HASH_MATCH=True`; the on-disk worker bundle SHA-256 matches the signed deployment manifest at audit time.
- `MysticOSSupervisor=Stopped`, Manual.
- No ACL, owner, file content, manifest, signature, artifact path, credential or service state was changed.

### Narrow remediation candidate — not yet authorized or applied

The audit supports considering a protected DACL on the Worker deployment directory only, leaving `F:\\`, `dist`, the repository, Node installation and config/Trust paths unchanged. The root directory's current owner would be preserved. A proposed inheritable ACL would contain only:
- `NT AUTHORITY\\SYSTEM`: Full Control.
- `BUILTIN\\Administrators`: Full Control.
- Dedicated Worker SID `S-1-5-21-3186558592-541748550-4220945294-1008`: Read & Execute.
- Supervisor service SID `S-1-5-80-1981394911-4285399649-182206739-3858481678-1332187504`: Read & Execute.

With the Worker root DACL protected, the 7 child objects (each currently having zero explicit ACEs) would inherit only those four principals from the Worker root. This is designed to remove the inherited Authenticated Users Modify grant from the subtree without changing its parent. The result must be read back on all 8 objects, confirming no broad/unknown ACEs, expected rights, owner preservation, no reparse points and unchanged signed bundle hash.

This is a proposal only. No permission to apply ACL changes is recorded in this checkpoint. A separate explicit approval of this exact target and ACE policy is required before provisioning.

### Status

- Read-only ACL scope audit: COMPLETE.
- Signed Worker bundle hash: PASS at audit time.
- Scoped ACL remediation: NOT AUTHORIZED / NOT APPLIED.
- Production Worker launch and READY: NOT VERIFIED.
- P1-A2 remains **OPEN — NOT PASS — PRODUCTION BLOCKED**.


<!-- P1-A2-M1-WORKER-DEPLOYMENT-ACL-REMEDIATION-PASS-2026-12-28 -->
## P1-A2 M1 Worker deployment ACL remediation — PASS — 2026-12-28

### Operator-supplied execution evidence

The explicitly approved scoped ACL remediation was applied only to:
`F:\\MysticOS-D-Backup\\MysticOS-Máy 1\\ui\\command-center\\dist\\lottery-capture-worker`

Exact operator output:

- `ACL_TARGET=F:\\MysticOS-D-Backup\\MysticOS-Máy 1\\ui\\command-center\\dist\\lottery-capture-worker`
- `ACL_OBJECT_COUNT=8`
- `ACL_ROOT_PROTECTED=PASS`
- `ACL_FOUR_PRINCIPALS_EXACT=PASS`
- `ACL_CHILD_INHERITANCE=PASS`
- `ACL_OWNER_PRESERVATION=PASS`
- `ACL_AUTHENTICATED_USERS_MODIFY_REMOVED=PASS`
- `WORKER_MANIFEST_HASH_UNCHANGED=PASS`
- `SUPERVISOR_REMAINS_STOPPED=PASS`
- `WORKER_DEPLOYMENT_SCOPED_ACL_REMEDIATION=PASS`

### Scope and interpretation

- The protected Worker deployment root has exactly the four approved principals: SYSTEM Full Control, BUILTIN\\Administrators Full Control, dedicated Worker SID Read & Execute, and MysticOSSupervisor service SID Read & Execute.
- All seven child objects inherit the approved four-principal DACL.
- Existing owners were preserved on all eight objects.
- The inherited Authenticated Users Modify grant is no longer present in the Worker deployment subtree.
- The Worker bundle hash still matches the signed manifest after the ACL operation.
- No parent ACL at `F:\\` or `dist` was modified. No Node, config, Trust directory/file, account, credential, manifest, attestation or service configuration was changed.
- Supervisor remained Stopped; no Worker process, Node production entrypoint, capture, or runtime broker handshake was performed.

### Next verification

Run the existing verify-only deployment trust command to revalidate the real trust ACL, Ed25519 attestation, manifest and all three artifact hashes after the ACL remediation. This command does not start the service or Worker.

P1-A2 remains **OPEN — NOT PASS — PRODUCTION BLOCKED** until live broker launch, authenticated pipes, READY, graceful drain and all remaining acceptance criteria pass.


<!-- P1-A2-M1-POST-ACL-DEPLOYMENT-TRUST-PASS-2026-12-28 -->
## P1-A2 M1 post-ACL deployment Trust verification — PASS — 2026-12-28

### Operator-supplied runtime evidence

After the scoped Worker deployment ACL remediation and handoff commit `0a3afe7ddbf88a9f17dfa9db059e3d3d1cfd1f8e`, the operator ran the existing verify-only executable command. Exact output:

- `WINDOWS_DEPLOYMENT_TRUST_SIGNATURE=PASS`
- `WINDOWS_DEPLOYMENT_ARTIFACT_HASHES=PASS`
- `WINDOWS_DEPLOYMENT_TRUST_VERIFY_ONLY=PASS`
- `P1_A2_POST_ACL_DEPLOYMENT_TRUST=PASS`

The command was the `--windows-deployment-trust-verify` path. It invokes the Trust loader and returns without starting the Windows service or launching Worker. The preceding script also checked that MysticOSSupervisor remained Stopped.

### Interpretation

- The actual Trust directory and trust-file ACL validation, Ed25519 detached attestation/keyring verification and signed manifest validation still pass after the Worker subtree ACL change.
- The manifest's Node executable, Worker bundle and config SHA-256 values still match the signed manifest.
- The Worker subtree ACL remediation did not invalidate deployment trust or artifact integrity.
- This verifies deployment Trust only. It does not verify Worker token acquisition in this invocation, process launch, WorkerCommand connection, pipe SID authentication, READY, publication, control relay, graceful drain or capture.

### Remaining prerequisite before another runtime attempt

- The Worker deployment subtree no longer inherits Authenticated Users Modify and has the exact four-principal DACL recorded in the previous checkpoint.
- The separate production Data Root/object-store ACL boundary remains to be re-audited. In particular, the P1-A2 contract warns that BUILTIN\\Users write access to protected state would let the restricted Worker token bypass the publication pipe, and that the Supervisor's narrow object-publication rights must be proven against the actual object tree.
- Do not infer that the previous WorkerCommand timeout is fixed merely from Trust verification.
- The prior one-time service/Worker launch approval has been consumed. A new explicit authorization is required before any production service start or Worker launch. No live capture is authorized.

P1-A2 remains **OPEN — NOT PASS — PRODUCTION BLOCKED**.


<!-- M1-1835-DAILY-TASK-OBJECTIVE-2026-12-28 -->
## M1 — Daily 18:35 Lottery Evidence Capture task objective and execution checkpoint — 2026-12-28

### Operational objective

The target operating behaviour for Machine 1 is a **daily scheduled run at 18:35 Asia/Ho_Chi_Minh**, analogous in schedule and unattended execution to the Machine 2 `MysticOS-XSMB-Live-Collector` task.

This is a separate M1 workload. Do not copy the M2 XSMB collector action, data paths, principal assumptions, or collector semantics onto M1. M1's scheduled workload is the source-owned Lottery Evidence Capture production composition behind `MysticOSSupervisor`, with the exact Worker identity, signed deployment manifest, restricted-token launch, authenticated WorkerCommand/Publication pipes, and Supervisor-owned control loopback.

A task that merely runs `Start-Service MysticOSSupervisor` is **not sufficient**. The Windows service currently starts the Node Worker and waits for authenticated READY, but the source-owned service-internal request producer/call sites for `health`, `lottery.capture`, or `xosomb.capture` are not implemented/identified. SCM STOP is a lifecycle signal, not a capture request. The eventual scheduled execution therefore needs a reviewed, fixed, service-owned request path and an explicit request/payload source; it must not widen the control-pipe DACL or introduce an unapproved external control client.

### Current M1 operator evidence — 2026-12-28

- `MysticOSSupervisor` exists, configured `Manual`, identity `NT SERVICE\MysticOSSupervisor`; its image points to the local Release executable under the M1 command-center workspace.
- Read-only Task Scheduler inventory on M1 returned `MATCHING_TASK_COUNT=0` for names/paths matching MysticOS, Lottery, EvidenceCapture, XOSOMB and Supervisor. No M1 18:35 task has been established by that inventory.
- Node process inventory returned `NODE_PROCESS_COUNT=0` after the failed attempt.
- Supervisor binary ProductVersion matched source commit `1.0.0+66c200cc9539c599f315029e6a89c188b0c639ea`.
- The exact Node installation directory DACL on `C:\Program Files\nodejs` was restored to protected state. Operator evidence: `DACL_PROTECTED=True`, owner and existing ACE semantics preserved, and the explicit `ADMIN\MysticLotteryWorker` ReadAndExecute ACE present. The earlier native `icacls` task reported a verification failure only because its verification expected the DACL to remain protected; subsequent readback confirmed the Worker ACE and exposed the inherited-DACL state. A later SYSTEM task protected the DACL while preserving the ACE set; operator output confirmed `DACL_OWNER_AND_ALL_ACE_SEMANTICS_PRESERVED=PASS` and `WORKER_RX_ACE=PASS`.
- A subsequent Supervisor startup attempt used the binary matching commit `66c200cc`. Service returned to `Stopped`, `WIN32_EXIT=1`, `SERVICE_EXIT=0`. Startup diagnostic: stage `worker-command-pipe-wait`; Worker PID `14372` exited `3221225506 / 0xC0000022` before WorkerCommand connection. No READY, authenticated pipe connection, control dispatch, publication relay, capture or graceful runtime drain was established.
- A FileIO/Registry ETW trace was started for that startup attempt. The operator supplied only the service state/version output; ETL path, converted event inventory and a matching denied object/operation have **not yet been supplied**. The root cause of `0xC0000022` therefore remains unproven. Do not infer a specific filesystem, registry, DLL or policy object from the exit code alone.

### Source and design boundary

- Current reviewed `main` HEAD at this checkpoint: `66c200cc9539c599f315029e6a89c188b0c639ea`.
- `WindowsSupervisorServiceHost` launches the fixed Node executable and signed Worker bundle with the restricted Worker primary token and minimal environment; it waits for the WorkerCommand connection and validates READY before publishing service state `Running`.
- `WindowsSupervisorControlClient` has in-process `health`, `lottery.capture`, and `xosomb.capture` APIs. The contract describes a same-process Supervisor control loopback and explicitly keeps the Supervisor service SID as the sole broker client. It does not approve an external task process, desktop process, CLI, or remote client on that pipe.
- The source review found no implemented service-owned capture request producer/call site that invokes the control client. No fixed production request payload/source for the 18:35 execution has been identified in the reviewed source.
- The Node Worker startup failure occurs before the capture-request boundary. Fixing Worker bootstrap is necessary but not sufficient to deliver a scheduled capture.
- No M1 Scheduled Task was created or modified in this checkpoint. No capture request was issued and no evidence object was created.

### Required implementation and acceptance sequence

1. **Resolve Worker bootstrap denial:** extract and inspect the ETW trace from the failed launch, correlate Node PID/process start with FileIO/Registry events, and identify the exact denied operation/object. Make only a justified, narrowly scoped correction; preserve the signed deployment/trust contract and all unrelated ACLs. Re-run non-capture startup verification until WorkerCommand authentication and READY pass.
2. **Complete the service-owned capture request path:** implement and test the fixed producer/dispatcher inside the approved Supervisor process boundary. Define where the validated Lottery request and any XOSOMB authorization input come from, how they are selected for the scheduled run, and how request IDs/idempotency are generated. Do not fabricate source, publisher, station, lottery-definition or XOSOMB authorization facts. Keep the existing exact control-pipe SID boundary and JSONL schema.
3. **Define scheduled-run lifecycle:** decide and test whether each 18:35 run starts a transient Supervisor instance, sends the fixed service-owned request, drains the active request, and stops, or uses another explicitly reviewed service-owned schedule mechanism. A task that only starts a long-running service must not be represented as a completed capture. Enforce one-instance behavior, bounded runtime, deterministic exit status and observable run result.
4. **Provision the M1 daily 18:35 Task Scheduler task:** only after steps 1–3 have passed. Use the reviewed least-privilege principal/logon design and fixed executable/arguments/working directory. Set daily recurrence at 18:35 Asia/Ho_Chi_Minh, explicit multiple-instance and execution-time-limit policy, and a durable result/log path. Preserve existing data and configuration; do not copy M2 task credentials, identity or path.
5. **Verify a real scheduled execution:** read back task XML and registration, then verify LastRunTime/LastTaskResult/NextRunTime, Worker authenticated connection, READY validation, the intended capture response, exact evidence artifacts and hashes, status, and graceful shutdown. Do not label the task operational until the 18:35 scheduled invocation itself has completed with a successful result. Distinguish a broker/health-only start from a Lottery capture and from XOSOMB capture.

### Status and next action

- Daily M1 18:35 operating objective: **CONFIRMED**.
- M1 Scheduled Task: **NOT CREATED**.
- Node Worker bootstrap / authenticated WorkerCommand / READY: **FAIL — 0xC0000022 before pipe connect**.
- Service-owned capture request producer: **NOT IMPLEMENTED / NOT IDENTIFIED**.
- Validated fixed capture request source/payload: **NOT ESTABLISHED**.
- Scheduled real capture and recurring result evidence: **NOT VERIFIED**.
- P1-A2 / M1 production acceptance: **OPEN — NOT PASS — PRODUCTION BLOCKED**.

**Next action:** extract the retained M1 ETL and startup diagnostic, identify the exact Node access-denied operation, and close the Worker READY gate before implementing the scheduled request producer or registering the 18:35 task.

No M2 task was modified. No M1 account, credential, deployment manifest, service configuration, Trust file, data file or capture artifact was changed by this documentation update.

## M2 dedicated service-account synthetic DACL acceptance — 2026-12-29

The operator-provided elevated PowerShell result confirms that the two approved temporary SCM probes ran under the actual dedicated local service identities:

- Founder: `Founder_TOKEN_AND_DACL=PASS`; observed token SID `S-1-5-21-3057113196-2164262938-3280137893-1022`; `OVERALL=PASS`.
- Zalo: `Zalo_TOKEN_AND_DACL=PASS`; observed token SID `S-1-5-21-3057113196-2164262938-3280137893-1023`; `OVERALL=PASS`.
- Aggregate: `SYNTHETIC_DACL_PROBE=PASS`.
- Exact temporary service cleanup: `MysticOSFounderDaclProbe_REMOVED=PASS` and `MysticOSZaloDaclProbe_REMOVED=PASS`.

The probe's aggregate assertions cover each role's own synthetic DPAPI payload read access, cross-service payload denial, own-payload write/create denial, Founder credential/session/nonce isolation, Zalo synthetic SQLite DB/WAL/SHM file access isolation, and Zalo read-only access to the synthetic Founder identity registry. The SQLite checks are filesystem ACL checks only, not SQLite engine, transaction, WAL recovery, or concurrency acceptance.

Retained synthetic evidence directory:
`C:\ProgramData\MysticOS Synthetic DACL Probe e3be2bdbcbd84be0a895c460d0f407be`.

This closes the dedicated-account token SID and synthetic filesystem DACL allow/deny gate on M2. SCM reports both temporary services removed. The supplied console excerpt does not include a separate process-tree/orphan audit marker; treat orphan-process verification as **NOT REPORTED**, not as an additional PASS.

No production service was installed or started; no real secret, production database, production ACL, OAuth configuration, Caddy/Vite process, or production activation flag was changed. `installAuthorized=false` and `productionActivationAuthorized=false` remain in force. The accepted nested WinSW→host→Node mechanics remain a separate test under `NT AUTHORITY\LocalService`; do not conflate it with a production service acceptance.

Next bounded action: read the two retained role reports and perform a read-only check that the exact probe service names and their process instances are absent. Do not rerun the probe or alter production state.

### M2 synthetic DACL probe read-only cleanup audit — 2026-12-29

Follow-up read-only inspection completed after the prior probe acceptance:

- Both retained role reports were independently re-read. Founder report: exact expected SID `S-1-5-21-3057113196-2164262938-3280137893-1022`, `OVERALL=PASS`, zero `=FAIL` lines.
- Zalo report: exact expected SID `S-1-5-21-3057113196-2164262938-3280137893-1023`, `OVERALL=PASS`, zero `=FAIL` lines.
- `PROBE_SERVICES_ABSENT=PASS`: neither exact temporary service name remains registered in SCM.
- `PROBE_PROCESS_ABSENT=PASS`: no process matching the probe executable remains bound to the retained evidence root; the read-only process check found no unidentifiable candidate.

This supersedes the previous statement that orphan-process verification was NOT REPORTED. The M2 synthetic dedicated-account SID/DACL and temporary-service/process cleanup gates are now **PASS** based on operator-provided output.

No probe was rerun and no machine state was changed during this follow-up. Retained synthetic evidence remains at `C:\ProgramData\MysticOS Synthetic DACL Probe e3be2bdbcbd84be0a895c460d0f407be`. Production install/activation flags remain false; production secrets, databases, ACLs, OAuth and real service operation remain outside this acceptance.

## M2 Caddy v2.11.9 production-edge artifact pin — 2026-12-29

### Verified artifact and provenance

- Caddy release: **v2.11.9**, 2026-11-05, Windows AMD64.
- Archive: `caddy_2.11.9_windows_amd64.zip`, 18,384,117 bytes; SHA-256 `AD93112D335EE687100C4C9F11BCED16CA590377976B7FE7883882B9E797E472`.
- Signed checksum-manifest archive SHA-512: `98753D5D42650383D00619AC70917A217141F9E92314185BF6C1B8B439CFCFDF8393DA0EBB4675C8CB3B23D29A19AABE99DC5ACA64FA1BFC3A1BA22509B06871`.
- Extracted binary: `caddy.exe`, 52,010,496 bytes; SHA-256 `2622E239C79DF700B0EB92CBD950D1EDEE365E155A7859F358F0E55F002DF591`; version output `v2.11.9 h1:bhZtcRKQOq0fuLvEgCdPYvUxXyGn9kzjG4lh2332DTE=`.
- Sigstore: Cosign v3.1.7 `verify-blob` returned `Verified OK`; the signed-manifest SHA-512 matched the archive. Certificate identity `https://github.com/caddyserver/caddy/.github/workflows/release.yml@refs/tags/v2.11.9`; OIDC issuer `https://token.actions.githubusercontent.com`.
- Operator evidence markers: `M2_CADDY_MANIFEST_SIGSTORE_VERIFY=PASS`, `M2_CADDY_ARCHIVE_SIGNED_HASH=PASS`, `M2_CADDY_ARCHIVE_CONTENT_AUDIT=PASS`.

### Source gates, validation and publication

- The staging manifest now pins Caddy v2.11.9, Windows AMD64 archive SHA-256/SHA-512, extracted binary SHA-256, signed checksum-manifest match, Sigstore method/status, Cosign version, certificate identity and OIDC issuer.
- `productionArtifactPin`: **PASS**. `productionExecutableIdentity`: **BLOCKED** because production `runtime`, `entryPoint` and `packageScript` are still null.
- Caddy listener bind host/port remain null; `healthProbe.status=unsupported`. The overall production edge remains **BLOCKED**.
- M2 gates for the three-file source patch: Prettier PASS; ESLint PASS; TypeScript `tsc -b` PASS; targeted Vitest 2 files / 19 tests PASS.
- Source commit `e5ee59fd26abc609302b0e4a8ba57d1a1a06ef6f` was cherry-picked on remote parent `ed257cf2afffeef86ab6661bb57071d9f54ba51e` as `acbb0aaf118d4e49832565deb05decb18336040b`. The cherry-picked Caddy service object matched the source commit; every non-Caddy manifest field matched remote main, including WinSW 2.15.0. Push succeeded and a fetch-back verified remote `main` exactly matched `acbb0aaf118d4e49832565deb05decb18336040b`.
- No GitHub Actions CI was run.

### Production boundary

- The selected architecture remains managed tunnel / protected edge, with application and Caddy listeners intended to remain internal/loopback. The architecture selection does not authorize installing a tunnel agent, creating DNS, opening router ports, configuring firewall/ingress, or activating production.
- No Caddy service was installed or started for this artifact task. No service identity/XML, production Caddyfile, canonical hostname, listener, separate health port, route allowlist, certificate/key, credential, production ACL or activation flag was provisioned or changed. No production API route is approved.
- Keep `installAuthorized=false` and `productionActivationAuthorized=false`. Caddy artifact identity is verified; production deployment readiness is not.

### M2 repository synchronization and preservation state

The remote publication succeeded, but the primary M2 checkout was **not** synchronized afterward:

- Primary checkout: `T:\MysticOs Máy 2\ui\command-center`; local branch `main` remains at `e5ee59fd26abc609302b0e4a8ba57d1a1a06ef6f`. The Caddy artifact publication commit on remote `main` is `acbb0aaf118d4e49832565deb05decb18336040b`; the follow-up documentation checkpoint is `b84c58b94ed59daca974773d5068b2524cc3b041`. Remote `main` therefore remains ahead of the primary local checkout; do not push from that stale checkout.
- Windows case-insensitive filesystem collision: Git index contains both `docs/README.md` (blob `1b78b07f91029377f2e854dcf9758ae3dadc8787`) and `docs/readme.md` (blob `c41327357660124ee213bfff404d0d381c257d83`), while disk exposes one physical `README.md` and `core.ignorecase=true`. Remote commit `8d1871bbcbf51e45680950420491105c40f7ce83` removes the lowercase path; direct rebase failed on the case-collision checkout.
- An attempted `skip-worktree` guard for the lowercase entry was not cleared after the subsequent rebase failure. Treat the primary checkout index state as requiring inspection; do not assume its status output proves the lowercase path is clean. Do not reset or force-push.
- Preservation stashes remain; none was popped or dropped:
  - `preserve-docs-readme-2026-12-29` — README case-variant patch.
  - `preserve-non-caddy-work-2026-12-29` — lowercase README and command-center lockfile changes were observed in its stat.
  - Earlier XSMB preservation stashes remain untouched.
- `release-backups/ ` remains untracked and must be preserved. Do not clean, remove, or include it in unrelated commits.
- Temporary publication clone: `%TEMP%\MysticOS-Caddy-publish-v2-20261229`. Its checkout emitted Windows `Filename too long` errors for six long `docs/continuity/STAGE_...` paths even though checkout returned exit code 0. It was used to publish and verify the commit; do not treat its working tree as a complete canonical checkout or remove it without first checking its state.
- An earlier `git worktree add` attempt failed before creating/registering its temporary worktree. Other pre-existing worktrees were not modified.

Next bounded action: resolve the M2 Windows README case-collision and long-path checkout limitations without dropping either preservation stash or touching `release-backups/`; then fast-forward/synchronize the primary M2 `main` checkout to the published remote commit. Do not rerun already-passing Caddy source gates unless relevant source changes.

## M2 XSMB rolling 10-day backfill — pause checkpoint — 2026-12-29

### Repository and source baseline

- Repository: `nguyenhothanhtuan19101978-creator/MysticOS`; working branch remains `main`.
- The M2 local checkout identity was operator-verified as `main`, HEAD `3420724297b4517e4659720461fece4c9a5ce3ce`; the two relevant worktree blobs matched GitHub at that checkpoint.
- GitHub `main` source baseline fetched for this work:
  - `ui/command-center/tools/mystic-number-lab/xsmb-live-collector.ts` — blob `ab2276ddeb2358c4e5b7212ed283ebaada926d18`.
  - `ui/command-center/tools/mystic-number-lab/xsmb-live-collector.test.ts` — blob `67d625a06bab3e9e19ecf7e19a2535dc59ba3667`.
- Existing source still implements a single-day live collection and latest-snapshot write. It has no historical archive/backfill writer. `runCollector` is declared as `export async function runCollector(`; any patch precondition must recognize this exact exported declaration rather than assume a non-exported function signature.

### Requested behavior and invariants

- Daily task `\\MysticOS-XSMB-Live-Collector` remains scheduled for 18:35 Asia/Ho_Chi_Minh. No task action, trigger, principal, or registration was changed in this work.
- The requested rolling window is exactly **10 distinct calendar dates: today plus the preceding 9 dates**. For 2026-12-29, the intended window is 2026-12-20 through 2026-12-29. Historical API records supply the prior 9 dates; the LIVE endpoint supplies today.
- Validate each API date/record independently. Preserve the existing eight-tier/27-result validation and the rule that `g8` must remain empty/absent; do not map it into another prize tier.
- Archive files use the established LocalAppData convention:
  `%LOCALAPPDATA%\\MysticOS\\mystic-number-lab\\archive\\xsmb-YYYY-MM-DD.json`.
- Historical archive records are immutable by default: never overwrite an existing successful archive or automatically delete history. If the same date arrives with different content, preserve it as a separate version (content-hash-qualified name); do not replace the canonical archive.
- `xsmb-latest.json` remains the mutable compatibility projection for the existing UI. It may be updated only after the full 10-date window has been validated. An incomplete window must not be advertised as a successful latest snapshot.
- A partially collected immutable archive set may remain after an incomplete attempt, but the latest projection must remain unchanged unless all 10 dates pass validation.

### Patch attempt and pause state — operator output 2026-12-29

- The earlier full PowerShell patch script stopped at its precondition for locating the original `runCollector` implementation:
  `Không tìm thấy duy nhất runCollector implementation gốc.`
- The source declaration on GitHub is explicitly `export async function runCollector(`, which explains why the prior precondition did not match. The precondition must be corrected in a newly rebuilt script; do not continue applying isolated edits to the old script.
- The previous attempt to match the test import block also failed because the replacement depended on the exact import formatting. A whitespace/newline-independent structural match is required.
- The output supplied for the latest attempt does not contain the final `M2_XSMB_BACKFILL_PATCH=COMPLETE` marker. Therefore the patch is **NOT VERIFIED / NOT COMPLETE**. Do not claim that source or test changes were applied, and do not assume backup creation succeeded merely because backup-related Write-Host statements appeared in the pasted command text.
- No targeted gates, commit, or push for this backfill patch have been reported. Existing source/test baseline remains the last verified GitHub version above.

### Resume procedure

1. Fetch the latest `main` versions of both source and test files again before preparing the patch; do not assume the recorded blob SHAs remain current.
2. Rebuild one complete PowerShell script from those exact file contents. All structural preconditions must run before creating backups or writing either file. Match exported function declarations and import blocks independent of whitespace/newlines; require exactly one match for each intended replacement.
3. If any precondition fails, stop before any write. If backup/write fails partway, restore both original files from the backups and report exact recovery status. Preserve any existing backup rather than overwriting it.
4. Add focused tests for the 10-date rolling window, historical/live source selection, invalid or missing dates, duplicate same-date records with different content, immutable archive collision behavior, and the rule that latest is not updated for an incomplete window.
5. Run only relevant Prettier, ESLint, TypeScript and targeted Vitest gates after the patch is actually applied. Do not run GitHub Actions.
6. Only after all relevant gates pass, commit and push directly to `main`; fetch back and verify the resulting files/commit. Do not create a branch or PR.

**Pause status:** M2 XSMB rolling 10-day backfill remains **NOT IMPLEMENTED / NOT VERIFIED**. No new runtime collection was initiated. Resume from the source baseline and procedure above; do not ask the operator to repeat the already supplied requirements.



## M1 P1-A2 Node USER32 / Window Station diagnostic — 2026-12-29

**Status: ROOT-CAUSE INVESTIGATION IN PROGRESS — P1-A2 OPEN / NOT PASS / PRODUCTION BLOCKED.**

Latest M1 operator evidence:
- Raw Worker Batch token: CMD exits 0; Node exits `0xC0000142`. The Node failure persists with working directory `C:\\Windows\\System32` and when CMD creates Node as a child.
- CDB Loader Snaps: `USER32.dll` initialization routine fails during `DLL_PROCESS_ATTACH`; process initialization then exits with `0xC0000142`.
- Worker Window Station: `Service-0x0-155e950$`; Worker thread Desktop: `Default`.
- Window Station DACL: four Allow ACEs, for `NT SERVICE\\MysticOSSupervisor` and `BUILTIN\\Administrators` (two ACEs each, including inheritance entries). Desktop DACL: two Allow ACEs, one for each trustee. Worker SID `S-1-5-21-3186558592-541748550-4220945294-1008` has no ACE in either DACL.
- Worker-token AccessCheck denied all tested Window Station/Desktop rights with `GRANTED=0`.
- GitHub `main` `WindowsJobSession.cs` creates `StartupInfo` with `Desktop = null`; the same startup structure is passed to `CreateProcessW` and `CreateProcessWithTokenW`.

**Interpretation:** evidence strongly correlates the Node USER32 initialization failure with the Worker token's lack of access to the Supervisor Window Station/Desktop. It does not yet prove which USER32 operation fails or that a specific denied right is the direct cause. The process-token reopen failure (`ERROR_ACCESS_DENIED=5`) is a separate process/token-handle access check and does not prove the launched process had the wrong token.

**Next bounded investigation:** identify the actual Window Station/Desktop association and access-bearing handles in the Node process, and capture a failure-specific USER32/Win32 diagnostic. Do not modify ACLs or grant Worker rights until the required access is established and separately approved.

No ACL, account, group, privilege, token policy, credential or service configuration was changed. No Worker production process or capture was launched. P1-A2 remains **OPEN — NOT PASS — PRODUCTION BLOCKED**.

Detailed record: [M1 Node USER32 / Window Station diagnostic](ui/command-center/tools/mystic-lottery-evidence-capture/P1_A2_M1_NODE_USER32_WINDOW_STATION_DIAGNOSTIC_2026-12-29.md).


## M2 P1-A2 identity-boundary qualification — 2026-12-31

### Qualification result — PASS

The M2-only, non-production identity-boundary qualification completed on 2026-12-31 using the isolated synthetic ciphertext copy. Detailed evidence and all operator-reported markers are recorded in [P1_A2_SIGNING_PROVIDER_CONTRACT.md](ui/command-center/tools/mystic-lottery-evidence-capture/P1_A2_SIGNING_PROVIDER_CONTRACT.md), §17.

- **Supervisor:** temporary SCM service ran under \`NT SERVICE\\MysticOSSupervisor\`. Exact identity, non-administrator token, loaded profile hive, DPAPI CurrentUser denial and NTFS protected-ciphertext read denial all PASS. The service reached STOPPED with zero service exit codes.
- **Worker:** temporary local account \`MysticLotteryWorker\`, SID \`S-1-5-21-3057113196-2164262938-3280137893-1025\`, was verified as BUILTIN\\Users only and not Administrators. The profile-loaded credential-process probe exited 0; identity, standard-user token, profile hive, DPAPI CurrentUser denial and NTFS read denial all PASS. No \`SeBatchLogonRight\` was assigned. This is an interactive-style token test only and does not qualify the production batch-logon token.
- **Broker positive control:** temporary SCM service ran under \`NT SERVICE\\MysticOSP1A2SigningBroker\`. Exact identity, non-administrator token, loaded Broker profile, DPAPI CurrentUser Unprotect and protected ciphertext read all PASS. This is a positive control, not the production P1-A2 signing broker.
- **Shared ciphertext:** 400 bytes; SHA-256 \`416CA0C070FEDA6D79460CB7B34B3D933CCCFAB7D265CBC0DDE9B121336B4692\`. The value remained unchanged through all three probes and final audit.

### Cleanup and preservation — PASS

- Temporary Supervisor and Broker qualification services were deleted; final SCM checks confirmed the Supervisor service absent, and the Broker service deletion completed successfully.
- Temporary Worker account and its profile were removed after confirming the profile was unloaded and non-special.
- Temporary Worker harness Read & Execute ACEs and temporary Broker Results Modify ACE were removed. Existing Results ACEs and the original \`ProbeBin\` directory were preserved; the versioned harness DACL was verified to match the original directory DACL, with no residual Worker ACE across seven checked paths.
- Broker profile remained loaded and was not deleted, reset, recreated or modified.
- The original signing/restart/reboot evidence and the synthetic ciphertext were preserved.

### Qualification boundary and next work

This PASS closes only the M2 non-production Supervisor/Worker/Broker identity-boundary test for the tested tokens and synthetic ciphertext copy. It does not qualify the production Worker batch-logon token, P1-A2 production broker implementation/service hardening, named-pipe server/client authentication and framing, M2 machine/client host binding, production key custody/trust provisioning, or production signing. F3 and F4 remain DEFERRED.

The repository contract defines \`MysticOS.P1A2.SigningBroker.v1\` and the fixed signing operation, but this qualification harness does not implement that production endpoint. No production key, ciphertext, keyring, trust artifact, service, named pipe, or signing request was provisioned or activated.

**Current disposition:** M2 synthetic DPAPI + Ed25519 integration, same-ciphertext service stop/start persistence, same-ciphertext machine reboot persistence, and Supervisor/Worker/Broker identity-boundary qualification are PASS within their stated scopes. Worker interactive-token limitation and F3/F4 deferrals remain. P1-A2 overall remains **OPEN / NOT PASS / PRODUCTION BLOCKED**. M1 Node USER32 / Window Station investigation is a separate workstream and remains unresolved as recorded in the preceding M1 diagnostic checkpoint.

## M1 P1-A2 USER32 follow-up — 2026-12-31

**Repository source baseline:** GitHub `main` at `3b5883bb8ae71d3ec93599f91be5d891a0cb585c`.  
**Disposition:** ROOT-CAUSE INVESTIGATION OPEN — P1-A2 OPEN / NOT PASS / PRODUCTION BLOCKED.

### New operator-supplied M1 evidence

- `MysticOSSupervisor` exists, State `Stopped`, StartMode `Manual`, StartName `NT SERVICE\MysticOSSupervisor`, ProcessId `0`.
- Configured image: `F:\MysticOS-D-Backup\MysticOS-Máy 1\ui\command-center\tools\mystic-lottery-evidence-capture\windows-supervisor\bin\Release\net8.0-windows\MysticOS.WindowsSupervisor.exe` (`--service`); reported file size 152,064 bytes.
- LastWriteTime was truncated in the supplied output and no SHA-256 was visible; the installed executable is not yet tied to the current GitHub source baseline.
- Matching Supervisor and LotteryEvidenceCapture Node processes: `NONE`.
- Diagnostic markers:
  ```text
  WORKER_NO_RESTRICTING_SIDS_NODE_RESULT=0xC0000142
  WORKER_NO_RESTRICTING_SIDS_CONTROL_EXIT_CODE=0x00000000
  NODE_RESTRICTED_TOKEN_STARTUP=FAIL:InvalidOperationException:WORKER_NO_RESTRICTING_SIDS_NODE_STARTUP_EXIT:0xC0000142
  ```
- The diagnostic labelled no-restricting-SIDs still produces Node initialization failure `0xC0000142`; this is consistent with the 2026-12-29 observation that removing restricting SIDs restored CMD but not Node. Restricting SIDs alone are therefore not a sufficient explanation. The exact token dump, harness/source revision and executable SHA-256 are absent, so do not infer a complete causal isolation.

### Current source findings

- Worker authorization allowlist remains the exact five SIDs in `AllowedGroups`. `S-1-2-1` (Console Logon) and `S-1-5-15` (This Organization) are separate context-group entries in `ExpectedContextGroups`; they are not authorization allowlist entries or restricting SIDs. Do not broaden the authorization or restricting-SID policy.
- The explicit-desktop USER32 runtime diagnostic avoids the documented NULL/empty-`lpDesktop` automatic Window Station/Desktop permission grant. Do not change it to NULL/empty desktop.
- A source-level fail-closed cleanup defect is present in `WindowsJobSession.LaunchSuspendedThenResumeCore`: if exact-process termination fails or is not observed, the launch method closes the process handle and throws before returning an `AdmittedProcess`. The runtime diagnostic then sees `process == null`, skips unresolved-session retention and disposes the Job Object. This does not meet the required unresolved-handle retention/fence semantics. No further resumed Worker diagnostic should use this path until fixed and covered.

### Safety / status

No ACL, account, group membership, privilege, credential, service configuration or Data Root change is recorded. Service end state is Stopped; no matching process remained. No production capture or live Worker protocol was run. **P1-A2 remains OPEN — NOT PASS — PRODUCTION BLOCKED.**

**Sole next action:** fix and deterministically cover the unresolved launch-cleanup retention path, then run a targeted .NET Release build/smoke only. Do not start/reconfigure the service, alter security policy, or launch another Worker as part of that code change.

Detailed evidence: `ui/command-center/tools/mystic-lottery-evidence-capture/P1_A2_M1_NODE_USER32_WINDOW_STATION_DIAGNOSTIC_2026-12-29.md`.


## M1 P1-A2 targeted build and unresolved-cleanup retention verification — 2026-12-31 21:02 +07:00

**Source baseline:** GitHub `main` HEAD `0e57755714cd95d1505a2d00f4926af69f2eac59`.  
**Evidence source:** operator-supplied M1 PowerShell output, 2026-12-31.  
**Disposition:** targeted native build and cleanup-retention smoke **PASS**; P1-A2 remains **OPEN — NOT PASS — PRODUCTION BLOCKED**.

### Exact M1 results

```text
LEGACY_SOURCE_PRESERVED=75A1AF302C926D5CE91D76C3D6A5A6C26A485DE34FBB9E448E30ABE871975894
Build succeeded.
0 Warning(s)
0 Error(s)
SUPERVISOR_RELEASE_BUILD=PASS
WINDOWS_JOB_UNRESOLVED_LAUNCH_CLEANUP_RETENTION=PASS
WINDOWS_JOB_UNRESOLVED_LAUNCH_PROCESS_HANDLE_RETAINED=PASS
WINDOWS_JOB_UNRESOLVED_LAUNCH_THREAD_HANDLE_RETAINED=PASS
WINDOWS_JOB_UNRESOLVED_LAUNCH_JOB_HANDLE_RETAINED=PASS
WINDOWS_JOB_UNRESOLVED_LAUNCH_REGISTRY_RETAINED=PASS
SERVICE_REMAINS_STOPPED=PASS
INSTALLED_SERVICE_BINARY_UNCHANGED=PASS
P1A2_TARGETED_VERIFICATION=COMPLETE
```

The build completed in 4.09 seconds with zero warnings and zero errors. The deterministic smoke exercised the unresolved unadmitted-launch cleanup path and verified that the process handle, thread handle, Job handle, and registry remain retained, including after explicit Dispose calls in the smoke.

### Local legacy source preservation

- An untracked/legacy local file named `WindowsWorkerUser32InitDiagnostic.cs` caused the initial compile errors because it referenced obsolete Native members and a launch method absent from current `main`.
- The file was moved out of the project directory, not deleted, to:
  `tools/mystic-lottery-evidence-capture/windows-supervisor-local-preserved-20261231/WindowsWorkerUser32InitDiagnostic.cs`.
- Its SHA-256 was verified after the move: `75A1AF302C926D5CE91D76C3D6A5A6C26A485DE34FBB9E448E30ABE871975894`.
- It was not tracked by Git. No GitHub source file was changed for this local build correction.

### Service and safety boundary

- `MysticOSSupervisor` remained Stopped.
- The installed service executable's SHA-256 before/after comparison was equal; the supplied output does not include the digest value.
- The verification build used a temporary output/intermediate location. No installed service binary replacement, service start, Worker/Node launch, ACL/account/credential change, or live capture occurred.
- This PASS establishes the targeted C# Release compilation and deterministic cleanup-retention smoke only. It does not establish the USER32 root cause, Node startup, production token acceptance, broker end-to-end behavior, or production readiness.

### Next action

Continue read-only source/evidence analysis of the explicit-desktop USER32 diagnostic and its remaining safe test boundary. Do not run the legacy diagnostic, do not launch Node/Worker, do not use NULL/empty `lpDesktop`, and do not change ACLs or identity policy. Any resumed child or USER32 initialization test remains separately gated and requires explicit approval.


## M1 P1-A2 USER32 diagnostic source-safety review — 2026-12-31 21:10 +07:00

**Source baseline:** GitHub `main` at `9999f7bf9550c4ce57f688c50465494802c0f71e`.  
**Scope:** read-only source/tree inspection only; no M1 runtime action.  
**Disposition:** current USER32 diagnostic is NOT an acceptable non-mutating stage-1 probe and must not be triggered. P1-A2 remains OPEN / NOT PASS / PRODUCTION BLOCKED.

### Findings

1. `WindowsWorkerUser32InitRuntimeDiagnostic.Run` obtains the current process Window Station and current thread Desktop and reads only `UOI_NAME`. It does not read `UOI_USER_SID`, Window Station/Desktop security descriptors, or token User/Logon SID for a correlated before/after comparison.
2. It calls `WindowsJobSession.LaunchDiagnosticSuspendedThenResume` with the explicit desktop path and Node executable plus `--version`. That API delegates to `LaunchSuspendedThenResumeCore`; the core creates suspended, performs Job admission, then resumes. The method name does not mean the child remains suspended.
3. The diagnostic therefore starts a real Node process under the Worker token. Its own success marker is deliberately limited to `USER32_DESKTOP_NODE_STARTUP=PASS;NODE_VERSION_ONLY;USER32_DLL_LOAD_NOT_INDEPENDENTLY_ASSERTED`; it cannot independently prove USER32 DLL initialization behavior.
4. The service host dispatches this diagnostic when the named global event `Global\\MysticOSSupervisor.User32InitDiagnosticProbe.20261231` is present. The dispatch runs the diagnostic, writes `startup-diagnostics.log`, reports the probe exit code, and sets the service state to Stopped. Do not create/signal this event or start the service to invoke it.
5. The repository tree contains no dedicated test file for `WindowsWorkerUser32InitRuntimeDiagnostic`. The previously passing cleanup-retention smoke covers `WindowsJobSession` handle retention only; it does not test USER32, DACL invariance, or the diagnostic's dispatch path.

### Required correction before any stage-1 runtime probe

A compliant stage-1 implementation must be distinct from the current Node runtime diagnostic:
- use explicit non-empty `lpDesktop`; never fall back to NULL/empty;
- create the child suspended, assign it to the existing kill-on-close Job Object, inspect the exact returned process/thread and object association, and terminate while still suspended;
- never call `ResumeThread`;
- capture Window Station/Desktop `UOI_NAME`, `UOI_TYPE`, `UOI_USER_SID` and security descriptors before and after, correlated with the exact Worker token User SID and Logon SID;
- fail closed if any descriptor changes, the process cannot be fenced, or the exact process exit is not observed;
- have deterministic tests for the no-resume path, descriptor comparison and unresolved cleanup retention.

A separate USER32 initialization test remains a later stage and requires explicit approval. It must use a purpose-built minimal diagnostic executable, not Node or the production Worker bundle, with explicit desktop and verified before/after descriptor invariance.

### Actions not taken

No event was created or signaled. The service was not started. No process was launched. No source, ACL, account, group, privilege, credential, service configuration, or Data Root was changed. No M1 runtime evidence was generated in this review.

**Next action:** design and review a separate suspended-only stage-1 probe API and deterministic tests on source; do not invoke it on M1 until the exact process-creation test is separately approved.


## P1-A2 M2 path registry and Stage 2 probe publish — 2027-01-01

**Purpose:** remove path-recall dependency from the M2 continuation.  
**Canonical path inventory:** `ui/command-center/tools/mystic-lottery-evidence-capture/P1_A2_M2_PATH_REGISTRY_2027-01-01.md`. Read this before preparing any further M2 PowerShell command.

### Current M2 locations captured

- P1-A2 repository root used by the latest publish command: `T:\MysticOS`.
- Command-center root: `T:\MysticOS\ui\command-center`.
- USER32 probe project: `T:\MysticOS\ui\command-center\tools\mystic-lottery-evidence-capture\windows-user32-init-probe\WindowsUser32InitProbe.csproj`.
- M2 interactive profile: `C:\Users\PC`; LocalAppData: `C:\Users\PC\AppData\Local`; TEMP: `C:\Users\PC\AppData\Local\Temp`.
- Current published probe: `C:\Users\PC\AppData\Local\Temp\MysticOS-Stage2-ReadOnlyMetadata-6ed050ec28fe4e7a90ff45b1f5aaa418\WindowsUser32InitProbe.exe`.
- Published probe SHA-256: `640E24A5AB66FEE7E2EA8FFABA362D9D2470473CA32EF78383E715AA41096684`.
- Retained qualification root: `C:\ProgramData\P1A2-DpapiQualification`; retained identity-boundary and Results-v2 paths are enumerated in the path registry.
- Approved M2 production custody path: `T:\MysticOS-KeyCustody\Private\m2-deployment-ed25519.dpapi` (approved path only; not proof the production directory or file exists).
- Source-bound Trust keyring path: `C:\ProgramData\MysticOS\LotteryEvidenceCapture\Trust\ed25519-keyring.json` (existence not established by this checkpoint).

### Critical distinctions

- Historical M2 XSMB workspace `T:\MysticOs Máy 2\ui\command-center` is not the latest P1-A2 checkout path.
- `C:\ProgramData\MysticOS\LotteryEvidenceCapture\Data` is documented as the M1 Data Root; M2's official Data Root is not established.
- M2 read-only SCM inventory reported `MysticOSSupervisor` NOT_INSTALLED; no M2 installed service image path is recorded.
- The old M1 TEMP probe path must not be reused on M2.

### Resume state

Source sync and USER32 probe publish PASS. The artifact is temporary and must be rechecked by existence and SHA-256 before use. DACL/MIC metadata and restricted Worker-token effective AccessCheck remain pending. USER32 runtime NOT RUN; child NOT CREATED. No service install/start or ACL mutation was authorized. P1-A2 remains OPEN / NOT PASS / PRODUCTION BLOCKED.

**Operating rule:** do not ask the operator to recall a previously recorded path. Read the M2 path registry first; discover only unknown state using read-only checks and update the registry before proceeding.

## M2 Stage 2 DACL/MIC metadata — 2027-01-01

Operator-supplied M2 read-only capture completed with P1A2_STAGE2_DACL_MIC_METADATA=PASS, stable probe SHA-256 640E24A5AB66FEE7E2EA8FFABA362D9D2470473CA32EF78383E715AA41096684, and SE_SECURITY_PRIVILEGE=NOT_MODIFIED. Eight path-chain objects were inspected. The probe and TEMP chain DACLs grant Full Access to SYSTEM, Administrators and interactive SID S-1-5-21-3057113196-2164262938-3280137893-1001; the M2 identity mapping confirms this SID is BUSADMIN\\PC, not the temporary Worker SID ending -1029. Thus the metadata does not establish Worker access. C:\\Users includes BUILTIN\\Users read/traverse-related ACEs; C:\\ carries High mandatory integrity / No-Write-Up. Blank MIC fields on child objects are not evidence of successful Worker access.

**Current bounded state:** DACL/MIC metadata PASS; WORKER_TOKEN_ACCESSCHECK=NOT_RUN; USER32_RUNTIME=NOT_RUN; CHILD_CREATED=NO; SE_SECURITY_PRIVILEGE=NOT_MODIFIED. M2 Supervisor remains NOT_INSTALLED. The existing Worker AccessCheck diagnostic is service-startup-dispatched, not a direct CLI mode, and requires deployment Trust plus Worker credential/token acquisition.

**Next action:** read-only discovery of the Worker local account, source-bound Worker DPAPI credential, deployment Trust artifacts and Supervisor diagnostic directory at the exact paths in P1_A2_M2_PATH_REGISTRY_2027-01-01.md §6.1. Do not provision, install/start service, modify ACLs, or launch a child. P1-A2 remains OPEN / NOT PASS / PRODUCTION BLOCKED.
## M2 Worker-token prerequisite inventory — 2027-01-01

Operator-supplied read-only discovery found the Worker local account ABSENT; `C:\ProgramData\MysticOS\Supervisor` and `worker-credential.dpapi` ABSENT; `C:\ProgramData\MysticOS\LotteryEvidenceCapture\Trust` and the deployment manifest, attestation and Ed25519 keyring ABSENT; and `MysticOSSupervisor` NOT_INSTALLED. Exact execution boundary: `WORKER_TOKEN_ACCESSCHECK=NOT_RUN`; `USER32_RUNTIME=NOT_RUN`; `CHILD_CREATED=NO`.

This establishes that the M2 deployment prerequisites are not provisioned at the source-bound paths. It does not prove there are no copies elsewhere. This is a prerequisite block, not a failed Worker AccessCheck. No account, directory, credential, Trust artifact, service, ACL or process was created or modified.

**Next action:** source-only review of the deployment/bootstrap provisioning contract and key-custody dependencies; prepare a minimal ordered provisioning plan for explicit approval. Do not provision, install the service, change ACLs or launch a child. P1-A2 remains OPEN / NOT PASS / PRODUCTION BLOCKED.
## M2 deployment prerequisite source review — 2027-01-01

Read-only review of current `main` confirms the Worker credential DPAPI migration is an explicit elevated command that requires an already-existing Supervisor credential directory with exact protected ACL and the pre-existing LSA Secret `L$MysticOSLotteryCaptureWorkerCredential`. It writes a DPAPI LocalMachine ciphertext file, verifies ACL and round-trip, preserves the LSA Secret, and does not create the Worker account or parent directory. M2 presence of that LSA Secret is still UNKNOWN; do not invoke migration until checked and separately approved.

The independent Deployment Trust loader requires a manifest, detached Ed25519 attestation and public keyring, exact protected ACLs, no reparse points, strict schema and artifact SHA-256 validation, and signature verification. ServiceMain verifies Trust before Worker-token acquisition and before SERVICE_RUNNING. The Worker AccessCheck is service-startup diagnostic dispatch, not a direct CLI-only mode.

M2 inventory still shows no Worker account, credential directory/file, Trust directory/artifacts or Supervisor service. No M2 deployment signing ceremony or production Trust artifacts are evidenced. The approved M2 DPAPI CurrentUser signing-key custody design is separate from the Worker credential's DPAPI LocalMachine mechanism.

**Next deliverable:** an ordered, source-derived M2 provisioning plan with independent approval gates for Worker identity/logon policy; protected credential directory and DPAPI migration only if the M2 LSA Secret is verified present; host-specific signing-key custody and signed deployment Trust inputs; exact Trust ACL creation/readback; and Supervisor deployment. No provisioning, migration, key generation, signing, ACL change, service installation/start or child launch is authorized by this review. P1-A2 remains OPEN / NOT PASS / PRODUCTION BLOCKED.
## M2 ordered provisioning plan and first gate — 2027-01-01

Source review confirms the repository has no writer that provisions `L$MysticOSLotteryCaptureWorkerCredential`; the existing migration command only reads an existing secret and migrates it to DPAPI LocalMachine. It does not create the Worker account, secret, credential directory or logon rights.

Execution is split into independent gates: (0) build in TEMP and run the existing LSA-secret interop existence diagnostic; (1) provision a dedicated local standard Worker account and approved Batch Logon / deny-interactive rights; (2) create/read back the exact protected credential directory and migrate the existing LSA secret to DPAPI LocalMachine only if present; (3) use the approved M2 key-custody path and a production signing ceremony to create host-specific manifest, detached Ed25519 attestation and keyring; (4) create/read back the exact protected Trust ACL and verify signed artifacts; (5) deploy/install Supervisor, then separately authorize service startup and restricted Worker AccessCheck. USER32 Stage 2 remains a separate child-process authorization.

The LSA interop probe queries the secret in process memory, emits status only and zeroes the retrieved value; it does not log the password or write the secret. If missing, denied or inconclusive, stop. No password or credential may appear in commands, transcripts, source or logs.

**Next action is Gate 0 only.** M2 currently lacks the Worker account, credential directory/file, Trust artifacts and Supervisor service. No later gate is authorized by this plan. P1-A2 remains OPEN / NOT PASS / PRODUCTION BLOCKED.
## M2 Gate 0 result — LSA credential secret absent — 2027-01-01

Operator ran the read-only LSA interop probe after a successful Release build (0 warnings, 0 errors). `LsaOpenPolicy` returned `0x00000000`; `LsaOpenSecret` returned `0xC0000034` (`STATUS_OBJECT_NAME_NOT_FOUND`) with no handle for `L$MysticOSLotteryCaptureWorkerCredential`. The required LSA Secret is therefore absent on M2 at probe time. The probe exited 1 and stopped as designed.

**Gate 0 = BLOCKED.** Do not run the existing LSA-to-DPAPI migration. Do not create the secret or proceed with Worker account, credential directory, Trust ACL/artifacts, service installation or runtime probes without a separately designed and explicitly approved credential bootstrap path. Repository source has no writer for this LSA secret. No child process was created; Worker AccessCheck and USER32 runtime remain NOT RUN. P1-A2 remains OPEN / NOT PASS / PRODUCTION BLOCKED.

## M2 Worker credential bootstrap — decision confirmed — 2027-01-01

Operator confirmed **Option B: direct DPAPI LocalMachine provisioning**, with no intermediate LSA Private Data secret. The existing M2 Gate 0 result (LSA Secret absent, `STATUS_OBJECT_NAME_NOT_FOUND`) therefore blocks only the old LSA migration route; it does not block the newly approved direct-DPAPI source design.

Implementation boundary:
- Bootstrap accepts the existing `MysticLotteryWorker` password through a secure interactive prompt only; no command-line, environment, plaintext-file, source, log or transcript secret transport.
- The Worker account must already exist and authenticate through `LOGON32_LOGON_BATCH`; creating the account, setting its password, adding groups or changing user rights is a separate deployment gate.
- The Supervisor credential directory must already exist with its exact source-required protected DACL. The bootstrap must not create/repair directories or ACLs and must refuse to overwrite an existing credential file.
- Protect directly with DPAPI LocalMachine; publish ciphertext only; verify ACL and round-trip; zero temporary buffers; remove partial output on failure.
- Keep the old LSA migration path for separately evidenced legacy hosts, but never invoke it as M2 bootstrap.

This confirmation authorizes source implementation and deterministic non-production tests only. It does not authorize M2 account/credential/ACL/Trust/service provisioning or runtime/child-process execution. M2 remains OPEN / NOT PASS / PRODUCTION BLOCKED.


## 2027-01-01 — M2 direct DPAPI credential bootstrap source checkpoint

Decision B is confirmed: M2 credential bootstrap uses DPAPI LocalMachine directly and does not create an intermediate LSA Private Data secret.

Source added on `main`:
- `WindowsWorkerCredentialStore.BootstrapDpapiFromInteractivePrompt()`
- CLI: `--windows-worker-credential-bootstrap-dpapi`

The source requires an existing local `MysticLotteryWorker` account, existing protected credential directory, elevated Administrator context, and an interactive non-redirected console. It reads the password without echo, verifies `LOGON32_LOGON_BATCH`, protects the bytes with DPAPI LocalMachine, validates the existing directory/file ACL policy, refuses overwrite, publishes ciphertext atomically, and performs DPAPI readback/constant-time comparison. It does not create the account, change its password, grant user rights, create directories, mutate directory ACLs, install/start the service, or provision Trust.

This is a source checkpoint only. Release build and targeted review remain pending. M2 still has no Worker account, credential directory/file, or installed Supervisor service. Do not run the bootstrap command until prerequisites are separately authorized and established. P1-A2 remains OPEN / NOT PASS / PRODUCTION BLOCKED.

## 2027-01-01 — P1-A2 direct DPAPI bootstrap build/review checkpoint

M2 Release build reported PASS: 0 warnings, 0 errors, 4.03 seconds. Targeted source review confirms secure interactive password entry, existing-account resolution, Batch Logon validation, DPAPI LocalMachine protection, exact file ACL validation, no-overwrite publication, and readback verification. No dedicated C# test project exists under the Windows Supervisor source tree, so build PASS is not runtime qualification.

Production bootstrap, account creation, credential file write, service installation/start, and Trust provisioning were NOT RUN. The Worker account and credential directory remain unprovisioned in the last inventory. Before provisioning, the account creation/password and Batch Logon right must be approved as a separate lifecycle step. P1-A2 remains OPEN / NOT PASS / PRODUCTION BLOCKED.


## M1 P1-A2 architecture decision and pause checkpoint — 2027-01-01

**Repository:** `nguyenhothanhtuan19101978-creator/MysticOS`, branch `main`.
**Source baseline reviewed before documentation updates:** `147d160f66c5c2fc22072a2d8b99c1b97a0c3ece`.
**Scope:** operator-confirmed architecture decision; GitHub source/documentation inspection; documentation-only changes in this checkpoint.
**Disposition:** revised target architecture APPROVED; implementation NOT DONE; P1-A2 remains **OPEN — NOT PASS — PRODUCTION BLOCKED**.

### Decisions confirmed by operator

1. **Option 1 selected:** the `MysticOSSupervisor` Windows service itself is to run under `BUSADMIN\pc`.
2. Node.js Worker is to be spawned directly by Supervisor under the same service process security context. The production launch path will not obtain or use a separate `MysticLotteryWorker` restricted primary token, `LOGON32_LOGON_BATCH`, Worker credential provider, or `CreateProcessWithTokenW` for that Worker.
3. Worker command/response JSON-lines will use redirected standard handles: requests through child `stdin`, JSONL readiness/responses/fatal frames through child `stdout`, and `stderr` kept separate for diagnostics.
4. The dedicated Object Publication Pipe remains in the production design. The existing no-filesystem-write-fallback rule remains unchanged.
5. The existing signed deployment manifest and artifact SHA-256 checks, fixed launch profile, suspended launch, Job Object kill-on-close/no-breakaway policy, process-incarnation journal, readiness validation, graceful drain and exact-process fencing remain required.

### Important token/session distinction

`BUSADMIN\pc` as the service logon account gives Supervisor a service logon token for that account; it does not guarantee that the token, session ID, loaded profile, environment or Window Station/Desktop is identical to the currently interactive `BUSADMIN\pc` logon. The service still runs in its service session unless M1 evidence proves otherwise. This identity change alone does not establish that the prior Node USER32 initialization failure is resolved.

### Source baseline findings — main `147d160f66c5c2fc22072a2d8b99c1b97a0c3ece`

- `windows-supervisor/WindowsSupervisorServiceHost.cs`: still requires `NT SERVICE\MysticOSSupervisor`, calls `WindowsWorkerTokenProvider.AcquireRestrictedPrimaryToken()`, creates WorkerCommand and Object Publication endpoints, adds both pipe paths to the Worker environment, and launches Node with the restricted token.
- `windows-supervisor/WindowsJobSession.cs`: the no-token path uses `CreateProcessW` with `bInheritHandles=false`, no explicit environment block and zero standard handles. The token overload still uses `CreateProcessWithTokenW`. Production stdio therefore is not yet wired.
- `LotteryEvidenceCaptureSupervisorEntryPoint.ts`: defaults to `process.stdin/stdout`, but production currently requires `MYSTICOS_WORKER_COMMAND_PIPE`; injected streams without the command-pipe path are test-only.
- `windows-supervisor/WindowsWorkerCommandPipeServer.cs` still authenticates the dedicated Worker SID. `WindowsWorkerEnvironmentBlock.cs` still exports `MYSTICOS_WORKER_COMMAND_PIPE` as well as the separate publication pipe.
- The existing `WindowsDiagnosticOutputCapture` demonstrates anonymous standard-handle pipe mechanics only for a diagnostic smoke. It is not the production relay implementation, combines child stdout/stderr on its output pipe, and does not establish the required separate production stderr channel.
- The publication endpoint currently assumes a distinct Worker principal. Because Supervisor and Node will share an account SID, publication admission must be re-reviewed to bind to the exact admitted Node PID and process creation time; accepting any client with the same account SID would be insufficient.

### Security and deployment implications

- Supervisor/Worker token privilege separation is intentionally removed. Node compromise can exercise the permissions available to the `BUSADMIN\pc` service token. The Job Object provides process lifetime/fencing, not equivalent security isolation.
- Re-evaluate effective access to the incarnation journal, deployment Trust, signing-key custody, service-control/control-pipe resources, Data Root, object store and publication IPC. Do not add ACEs or broaden rights as an automatic response to access failures.
- Verify service-logon authorization, secure SCM credential configuration, actual service token groups/privileges/integrity, environment/profile behavior and effective ACL access on M1. Never place the account password in source, chat, command line, environment or logs.
- The new decision supersedes the prior dedicated Worker target identity/transport policy. Existing `MysticLotteryWorker` account, credentials/secrets, directories, ACLs and other provisioned artifacts must be preserved pending an independent inventory-backed cleanup approval; do not delete them as part of this architecture change.

### Actions taken / not taken in this checkpoint

- Reviewed GitHub `main` source and existing architecture documents.
- Updated the P1-A2 native broker contract, capture README and this handoff to make the new decision authoritative over conflicting historical text.
- **No source-code change, build, test gate, service reconfiguration, service start/stop, Worker/Node launch, ACL/MIC change, account/group/right change, credential operation, Data Root mutation or capture was performed.**
- No password or credential was collected or stored.

### Resume point

Resume with source-only reconciliation on `main`: update the service identity check/preflight, replace the restricted-token Worker launch with a suspended `CreateProcessW` path using an explicit minimal environment and a strict standard-handle inheritance list, replace production WorkerCommand JSONL with stdin/stdout framing and a separate stderr relay, and rework publication-pipe client admission for the shared account identity. Add targeted tests for handle allowlisting, framing, EOF/drain, stderr isolation, child identity, Job admission and cleanup retention. Then perform the approved local build/gates. Treat actual SCM service-account reconfiguration as a separately executed local administrative step using a secure credential-entry mechanism, not a password-bearing source or chat operation. Do not start production service/Worker or perform live capture until its own acceptance gates are satisfied.



## MACHINE-2 RESUME CHECKPOINT — P1-A2 §8.56 / §8.57 — 2027-01-02

### Trạng thái và bằng chứng M2

- Máy làm việc: **M2**. Không áp dụng trạng thái service/account/credential/ACL/runtime lịch sử của M1.
- Repository: `nguyenhothanhtuan19101978-creator/MysticOS`, branch `main`.
- Local repository root đã được xác minh: `T:\\MysticOs Máy 2\\ui\\command-center`.
- Lưu ý quan trọng: đường dẫn Git trong repository bắt đầu bằng `ui/command-center/`; không bỏ tiền tố này khi dùng GitHub hoặc Git từ repository root.
- Commit chứa evaluator/harness §8.56: `dacd0cb63a181e206f560d5d18e6eff3e03970aa`.
- M2 local HEAD đã được người vận hành xác nhận trùng commit trên.
- M2 chạy `dotnet run --project .\\ui\\command-center\\tools\\mystic-lottery-evidence-capture\\windows-supervisor.tests\\MysticOS.WindowsSupervisor.IdentityPolicy.Tests.csproj --configuration Release`: **11/11 tests PASS**. Marker: `P1A2_BROKER_IDENTITY_POLICY_TESTS=PASS` và `P1A2_IDENTITY_POLICY_HARNESS=PASS`.
- Test harness chỉ xác minh pure identity policy evaluator với SID tổng hợp; không xác minh native token reader, Broker integration hoặc token production.
- P1-A2 vẫn **OPEN — NOT PASS — PRODUCTION BLOCKED**.

### Bản đồ đường dẫn — dùng repository root làm gốc

Local root trên M2:

`T:\\MysticOs Máy 2\\ui\\command-center`

| Thành phần | Đường dẫn tương đối từ repository root | Mục đích |
|---|---|---|
| P1-A2 project root | `ui/command-center/tools/mystic-lottery-evidence-capture/` | Source, test, README và tài liệu P1-A2 |
| Native Supervisor | `ui/command-center/tools/mystic-lottery-evidence-capture/windows-supervisor/` | C# service, Broker, pipe và native Windows adapter |
| Pure identity evaluator | `ui/command-center/tools/mystic-lottery-evidence-capture/windows-supervisor/WindowsP1A2BrokerIdentityPolicy.cs` | Policy evaluator thuần, không gọi Windows API |
| Broker service host | `ui/command-center/tools/mystic-lottery-evidence-capture/windows-supervisor/WindowsP1A2SigningBrokerServiceHost.cs` | Broker client authentication; điểm cần thay thế phép kiểm tra TokenUser cũ |
| Worker token provider (tham khảo native pattern, không tái sử dụng mù quáng) | `ui/command-center/tools/mystic-lottery-evidence-capture/windows-supervisor/WindowsWorkerTokenProvider.cs` | Existing GetTokenInformation helpers và SID/group parsing |
| Worker launch preflight | `ui/command-center/tools/mystic-lottery-evidence-capture/windows-supervisor/WindowsWorkerLaunchPreflight.cs` | Existing native token API declarations |
| Broker identity test project | `ui/command-center/tools/mystic-lottery-evidence-capture/windows-supervisor.tests/` | Standalone .NET test harness |
| Test project file | `ui/command-center/tools/mystic-lottery-evidence-capture/windows-supervisor.tests/MysticOS.WindowsSupervisor.IdentityPolicy.Tests.csproj` | Links pure evaluator source into test executable |
| Test entrypoint | `ui/command-center/tools/mystic-lottery-evidence-capture/windows-supervisor.tests/Program.cs` | 11 deterministic policy tests |
| Workstream overview | `ui/command-center/tools/mystic-lottery-evidence-capture/README.md` | Current architecture decisions and workstream status |
| P1-A2 broker contract | `ui/command-center/tools/mystic-lottery-evidence-capture/P1_A2_NODE_PRODUCTION_COMPOSITION_AND_BROKER_CONTRACT.md` | Approved architecture and security boundaries |
| Native Broker token reader specification §8.57 | `ui/command-center/tools/mystic-lottery-evidence-capture/P1_A2_BROKER_NATIVE_CLIENT_TOKEN_READER_SPEC.md` | Native token acquisition, safe buffer/SID parser, deterministic tests and integration gates |
| Cross-machine handoff | `HANDOFF_MYSTICOS.md` | Machine-specific checkpoints and path index |

PowerShell project path từ local repository root:

`$project = '.\\ui\\command-center\\tools\\mystic-lottery-evidence-capture\\windows-supervisor.tests\\MysticOS.WindowsSupervisor.IdentityPolicy.Tests.csproj'`

### Audit native reader — kết luận source hiện tại

- Broker host hiện lấy `WindowsIdentity.GetCurrent().User` trong `RunAsClient` rồi so sánh với Supervisor SID. Đây là sai mô hình cho chính sách đã chốt: TokenUser là account SID; Supervisor service SID phải được tìm trong TokenGroups.
- `WindowsWorkerTokenProvider.cs` có sẵn các helper `ReadFirstSid`, `ReadSidAndAttributes` và `ReadTokenInformation`, nhưng helper group reader hiện đọc GroupCount và duyệt entries mà chưa chứng minh đầy đủ bounds validation cho buffer length, count, pointer range và SID structure. Không copy helper đó nguyên trạng vào Broker.
- Tách native reader Broker thành adapter riêng; đọc impersonation token bên trong `NamedPipeServerStream.RunAsClient`; lấy TokenUser và TokenGroups; validate buffer/offset/stride/pointer/SID; chuyển dữ liệu chuẩn hóa sang pure evaluator. Mọi lỗi phải fail closed.
- Giữ nguyên Pipe DACL chỉ cấp ReadWrite cho Supervisor SID. Không thay đổi `VerifyBrokerIdentity()`, service identity, account, credential, ACL, Trust hoặc runtime trong bước thiết kế/test adapter.

### Next action

Tạo đặc tả và deterministic test harness cho native-reader adapter trước khi tích hợp production: token acquisition failure, TokenUser/TokenGroups API failure, truncated buffer, GroupCount overflow/invalid count, invalid offset/stride, null/out-of-range SID pointer, invalid SID, enabled/disabled/deny-only attributes, duplicate service SID và cleanup/lifetime. Giữ parser/buffer validation có thể kiểm thử độc lập bằng buffer giả lập; lớp native interop chỉ chịu trách nhiệm lấy buffer thật và handle lifetime. Không thực hiện service provisioning, native runtime execution hoặc ACL/account mutation.


## P1-A2 §8.58 — Pure token buffer parser source checkpoint — 2027-01-02

### Paths (repository-root relative; preserve full prefix)

- Parser source: `ui/command-center/tools/mystic-lottery-evidence-capture/windows-supervisor/WindowsP1A2TokenBufferParser.cs`
- Evaluator source: `ui/command-center/tools/mystic-lottery-evidence-capture/windows-supervisor/WindowsP1A2BrokerIdentityPolicy.cs`
- Harness project: `ui/command-center/tools/mystic-lottery-evidence-capture/windows-supervisor.tests/MysticOS.WindowsSupervisor.IdentityPolicy.Tests.csproj`
- Harness entrypoint: `ui/command-center/tools/mystic-lottery-evidence-capture/windows-supervisor.tests/Program.cs`
- Native reader specification: `ui/command-center/tools/mystic-lottery-evidence-capture/P1_A2_BROKER_NATIVE_CLIENT_TOKEN_READER_SPEC.md`

### Source checkpoint

- Added a platform-independent parser for synthetic TOKEN_USER and TOKEN_GROUPS buffers, including x86/x64 layout handling, bounded returned lengths, 1 MiB buffer ceiling, 2048 group ceiling, checked offset/stride arithmetic, in-buffer SID pointer/range validation, structural SID checks and exact group-attribute preservation.
- Extended the existing standalone harness with synthetic parser cases; project links the parser source.
- Parser is not a native reader: no OpenThreadToken, GetTokenInformation, IsValidSid P/Invoke, handle ownership or Broker integration exists in this checkpoint.
- Source has been committed on `main`; **M2 local build/test is pending**. No parser PASS marker is claimed.
- The harness still includes the previous 11 pure evaluator tests.

### M2 local gate command

Run from `T:\\MysticOs Máy 2\\ui\\command-center` after syncing the current `main` commit:

```powershell
$project = '.\\ui\\command-center\\tools\\mystic-lottery-evidence-capture\\windows-supervisor.tests\\MysticOS.WindowsSupervisor.IdentityPolicy.Tests.csproj'
dotnet run --project $project --configuration Release
if ($LASTEXITCODE -ne 0) { throw 'P1A2_TOKEN_BUFFER_PARSER_TESTS=FAIL' }
Write-Output 'P1A2_TOKEN_BUFFER_PARSER_TESTS=PASS'
```

P1-A2 remains **OPEN — NOT PASS — PRODUCTION BLOCKED**. Do not perform service, account, credential, ACL, Trust or runtime changes as part of this parser gate.


## M2 P1-A2 — pure token parser verification — 2027-01-02 12:02 +07:00

- Machine: M2.
- Repository root: `T:\\MysticOs Máy 2\\ui\\command-center`.
- Main sync: `git pull --ff-only --quiet origin main` completed without error.
- Harness project:
  `ui/command-center/tools/mystic-lottery-evidence-capture/windows-supervisor.tests/MysticOS.WindowsSupervisor.IdentityPolicy.Tests.csproj`
- Parser source:
  `ui/command-center/tools/mystic-lottery-evidence-capture/windows-supervisor/WindowsP1A2TokenBufferParser.cs`
- Policy source:
  `ui/command-center/tools/mystic-lottery-evidence-capture/windows-supervisor/WindowsP1A2BrokerIdentityPolicy.cs`
- Harness entrypoint:
  `ui/command-center/tools/mystic-lottery-evidence-capture/windows-supervisor.tests/Program.cs`
- Specification:
  `ui/command-center/tools/mystic-lottery-evidence-capture/P1_A2_BROKER_NATIVE_CLIENT_TOKEN_READER_SPEC.md`

Operator terminal markers:
`IDENTITY_POLICY_HARNESS=PASS`,
`P1A2_BROKER_IDENTITY_POLICY_AND_TOKEN_PARSER_TESTS=PASS`,
`P1A2_TOKEN_BUFFER_PARSER_TESTS=PASS`.

**M2 status:** pure evaluator and parser harness PASS. This is not native-reader, Broker integration,
service runtime or production acceptance evidence.

**Next:** implement the injectable native token acquisition/validation adapter and deterministic
native API seam/ownership tests. Do not integrate it into the Broker host yet. Preserve the
existing Pipe DACL and all machine identity, service, credential, Trust and ACL state.


## P1-A2 native token reader — implementation paths and pending M2 gate

All paths are relative to repository root. M2 local root:
`T:\\MysticOs Máy 2\\ui\\command-center`.

- Native reader:
  `ui/command-center/tools/mystic-lottery-evidence-capture/windows-supervisor/WindowsP1A2ClientTokenReader.cs`
- Injectable native API seam tests:
  `ui/command-center/tools/mystic-lottery-evidence-capture/windows-supervisor.tests/WindowsP1A2ClientTokenReaderTests.cs`
- Pure buffer parser:
  `ui/command-center/tools/mystic-lottery-evidence-capture/windows-supervisor/WindowsP1A2TokenBufferParser.cs`
- Pure identity policy:
  `ui/command-center/tools/mystic-lottery-evidence-capture/windows-supervisor/WindowsP1A2BrokerIdentityPolicy.cs`
- Harness entrypoint:
  `ui/command-center/tools/mystic-lottery-evidence-capture/windows-supervisor.tests/Program.cs`
- Harness project:
  `ui/command-center/tools/mystic-lottery-evidence-capture/windows-supervisor.tests/MysticOS.WindowsSupervisor.IdentityPolicy.Tests.csproj`
- Detailed security specification:
  `ui/command-center/tools/mystic-lottery-evidence-capture/P1_A2_BROKER_NATIVE_CLIENT_TOKEN_READER_SPEC.md`

Native reader and fake API seam tests are now present on `main`; M2 execution is pending. Run from the M2 repository root:

```powershell
git pull --ff-only --quiet origin main
if ($LASTEXITCODE -ne 0) { throw 'M2_MAIN_SYNC=FAIL' }
$project = '.\\ui\\command-center\\tools\\mystic-lottery-evidence-capture\\windows-supervisor.tests\\MysticOS.WindowsSupervisor.IdentityPolicy.Tests.csproj'
$output = dotnet run --project $project --configuration Release 2>&1
if ($LASTEXITCODE -ne 0) { $output | Select-Object -Last 20; throw 'P1A2_NATIVE_READER_HARNESS=FAIL' }
$output | Where-Object { $_ -match '^P1A2_.*=PASS$' } | Select-Object -Last 4
Write-Output 'P1A2_NATIVE_READER_HARNESS=PASS'
```

This is a harness gate only. Broker host integration remains outside the current authorization boundary.


## M2 P1-A2 native token reader harness — PASS / tạm nghỉ — 2027-01-02

### Operator-supplied M2 execution evidence

Repository root:
`T:\\MysticOs Máy 2\\ui\\command-center`

The operator supplied the completed output from the expanded Release harness:

```text
P1A2_NATIVE_TOKEN_READER_SEAM_TESTS=PASS
P1A2_BROKER_IDENTITY_POLICY_AND_TOKEN_PARSER_TESTS=PASS
P1A2_NATIVE_READER_HARNESS=PASS
```

**M2 verified:** the native token reader fake-API seam tests and the combined pure identity-policy/token-buffer-parser harness passed. This supersedes the preceding “native reader M2 execution pending” checkpoint.

### Path index — repository-root relative

| Component | Path |
|---|---|
| Native token reader | `ui/command-center/tools/mystic-lottery-evidence-capture/windows-supervisor/WindowsP1A2ClientTokenReader.cs` |
| Native reader seam tests | `ui/command-center/tools/mystic-lottery-evidence-capture/windows-supervisor.tests/WindowsP1A2ClientTokenReaderTests.cs` |
| Pure token buffer parser | `ui/command-center/tools/mystic-lottery-evidence-capture/windows-supervisor/WindowsP1A2TokenBufferParser.cs` |
| Pure identity policy | `ui/command-center/tools/mystic-lottery-evidence-capture/windows-supervisor/WindowsP1A2BrokerIdentityPolicy.cs` |
| Harness entrypoint | `ui/command-center/tools/mystic-lottery-evidence-capture/windows-supervisor.tests/Program.cs` |
| Harness project | `ui/command-center/tools/mystic-lottery-evidence-capture/windows-supervisor.tests/MysticOS.WindowsSupervisor.IdentityPolicy.Tests.csproj` |
| Security specification | `ui/command-center/tools/mystic-lottery-evidence-capture/P1_A2_BROKER_NATIVE_CLIENT_TOKEN_READER_SPEC.md` |
| Cross-machine handoff | `HANDOFF_MYSTICOS.md` |

### Scope and security boundary

- The verified gate is a deterministic .NET Release harness using the fake native API seam and synthetic token buffers.
- This result does **not** prove a live Windows impersonation token can be acquired from a real named-pipe client, nor does it establish Broker host authentication or production behavior.
- Native reader output is still not integrated into `WindowsP1A2SigningBrokerServiceHost.AuthenticateSupervisorClient`; no `RunAsClient` wiring was added.
- No Pipe DACL, service, account, credential, Trust, filesystem ACL, machine identity, runtime or capture state was changed.
- M2 harness gate: **PASS**. P1-A2 overall: **OPEN — NOT PASS — PRODUCTION BLOCKED**.

### Next bounded step

Perform the separately scoped pure composition tests for native-reader snapshot → `WindowsP1A2BrokerIdentityPolicy.Evaluate`, including allowed and rejected identity cases. Keep Broker host integration and all machine/runtime/security-state changes outside scope until separately authorized.

**Tạm nghỉ:** no further machine-side action is requested by this checkpoint. Resume from the pure reader-to-policy composition test; do not rerun the already-passing harness unless relevant source changes.

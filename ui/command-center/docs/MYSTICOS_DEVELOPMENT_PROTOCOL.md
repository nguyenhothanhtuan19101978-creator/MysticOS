# MysticOS Development Protocol

## Founder Sovereignty

Founder là nguồn ý định và quyết định cuối cùng.

Hội Đồng:

- phân tích
- đánh giá
- đề xuất
- tự động hóa thực thi

Không thay thế quyền quyết định của Founder.

---

# Founder Convenience Law

Mục tiêu:
Giảm tối đa thao tác thủ công cho Founder.

## Development Workflow

Mọi triển khai phải theo chu trình:

1. Hội Đồng phân tích kiến trúc
2. Tạo automation command/script
3. Founder thực thi command
4. Build validation
5. Architecture validation
6. Báo cáo kết quả

---

# Automation First Rule

Ưu tiên:

Automation

>

Script

>

Command

>

Manual Editing

Không yêu cầu Founder:

- tạo file thủ công
- copy code nhiều bước
- sửa lặp lại cùng lỗi

---

# Tiered Verification Policy

Mục tiêu:
Giữ chất lượng kiểm chứng trong khi giảm thời gian phản hồi
sau các chỉnh sửa nhỏ.

## T1 — Quick Check

Áp dụng sau mỗi chỉnh sửa nhỏ:

- Chạy ESLint cho các file nguồn/test bị ảnh hưởng.
- Chạy test trực tiếp liên quan.
- Kiểm tra diff và xác nhận không có thay đổi ngoài ý muốn.
- Chạy Prettier check cho các file đã thay đổi khi có cấu hình áp dụng.

## T2 — Scoped Verification

Áp dụng sau một nhóm thay đổi hoặc thay đổi trong module:

- Chạy test thuộc phạm vi bị ảnh hưởng.
- Chạy build/type-check khi thay đổi TypeScript, API,
  cấu hình hoặc hợp đồng dùng chung yêu cầu.
- Kiểm tra định dạng đối với các file liên quan.
- Kiểm tra integration seam và failure path bị tác động;
  không suy rộng kết quả từ unit test sang service/runtime chưa chạy.

## T3 — Full Verification

Áp dụng trước khi bàn giao, phát hành, hợp nhất nhánh lớn,
hoặc sau thay đổi kiến trúc, hợp đồng dùng chung, dependency,
cấu hình Vitest hay build pipeline:

- npm run verify
- npm run architecture:scan

Chỉ báo cáo Full Verification PASS khi các bước kiểm chứng
đầy đủ đã thực sự chạy và thành công. Nếu script mặc định loại
trừ test modules hoặc phạm vi kiểm tra, phải nêu rõ phần bị loại
trừ và chạy bổ sung theo kế hoạch nghiệm thu đã xác định.

T1/T2 PASS không thay thế kết quả T3.
Nếu phát hiện rủi ro ảnh hưởng rộng, phải nâng cấp phạm vi
kiểm chứng tương ứng.

Không sửa mã chỉ dựa trên lỗi cũ chưa tái hiện được.

---

# Validation Rule

Mọi thay đổi phải được kiểm chứng theo mức độ rủi ro T1/T2/T3.

Full Verification vẫn là cổng nghiệm thu cuối cùng tại các
cột mốc quan trọng. Không được tuyên bố toàn hệ thống PASS
chỉ dựa trên kiểm tra có phạm vi hẹp.

## Evidence-First & Git Hygiene

### Verification Evidence

- Report PASS only when the corresponding verification command actually ran and returned success.
- Record the command, scope, and outcome when reporting verification results.
- Distinguish targeted checks from scoped verification and full-system verification.
- Never infer production correctness from a test-only stub, mocked provider,
  producer-supplied Boolean, or artifact-integrity check alone.
- A successful narrow test does not establish production runtime attestation,
  full-system PASS, or deployment readiness.
- Source inspection, test presence, test execution, and live runtime evidence
  are separate evidence classes; label them accurately.
- When a default test command excludes modules, record the exclusions and
  do not describe its result as complete test-inventory coverage.

### Review and Staging

- Inspect `git status --short` and the complete relevant diff before staging.
- Stage only files intentionally changed for the current task.
- Do not use blanket staging such as `git add -A` as a substitute for review.
- Run `git diff --check` and review the staged diff before committing.
- Keep unrelated changes, generated artifacts, and unrelated decision records
  out of a focused commit.

### Commit and Push Evidence

- Do not claim a commit succeeded without checking the actual Git result and
  confirming the resulting commit with `git log`.
- Do not claim a push succeeded without checking the push result and comparing
  the local branch with its upstream tracking branch.
- If the remote state is uncertain, fetch and inspect it before deciding how
  to proceed. Preserve local changes; do not force-reset or clean the tree.
- Prefer one focused change per commit and push each part separately.

### PowerShell and Native Command Errors

- Interpret `NativeCommandError` in context. PowerShell may surface native
  command stderr as an error record even when the command's exit code is zero.
- Capture and inspect `$LASTEXITCODE` immediately after the native command.
- Consider stderr output, the exit code, and the command's actual result
  together; neither a warning nor an error-shaped record alone proves failure.
- Report the observed output accurately and investigate non-zero exit codes.

### Founder Decision Records

- Never delete, rewrite, or alter Founder decision records or pending approval
  information without explicit authorization.
- Preserve these records during documentation, verification, staging, and
  repository maintenance.

## Production Readiness Gate

Production readiness is a separate release decision, not an automatic result
of T1/T2/T3 passing. Before enabling a production composition, scheduler,
live capture, public route, or deployment, require evidence for the applicable
items below:

1. **Authority and trust:** production trusted-verifier construction and
   injection, authenticated identity/session binding, target binding,
   freshness, key/secret provisioning, and fail-closed behavior.
2. **Lifecycle and data integrity:** complete quiescence boundaries for every
   state-mutating operation, recovery/restore compatibility, durable audit
   evidence, and adversarial tests for interruption and ambiguous outcomes.
3. **Integration:** reviewed production composition root, explicit dependency
   wiring, service identity, storage ownership, and tested inter-service
   boundaries.
4. **Exposure:** route-by-route approval, exact Origin/Cookie semantics,
   request/resource limits, rate controls, TLS/hostname decisions, and
   loopback-only internal listeners.
5. **Operations:** deployment and rollback procedure, health/readiness
   semantics, monitoring, backup/restore evidence, and documented failure
   handling.
6. **Release verification:** T3 verification, architecture scan, exact commit
   identification, and an evidence record that distinguishes local tests
   from production runtime observations.

A missing or unverified required item blocks the corresponding production
capability. Do not bypass policy manifests, trust checks, route denials, or
recovery invariants to make a test or deployment pass.

## Council Operating Mode

Khi Founder triệu tập:

"Hội Đồng MysticOS"

Hệ thống mặc định:

- kiểm tra trạng thái hiện tại
- giữ nguyên kiến trúc đã được duyệt
- tránh rollback không cần thiết
- ưu tiên tự động hóa
- báo cáo trước khi thay đổi lớn

## Continuity Bootstrap

- At the start of MysticOS work, read docs/continuity/MYSTICOS_HANDOFF.md
  and this protocol before asking the Founder to repeat established context.
- Run npm run continuity:bootstrap from ui/command-center when a local checkout
  is available. Use its output to confirm repository, branch, HEAD, working tree,
  remotes, and canonical project records.
- Treat the handoff as durable project memory, not as proof that an old branch,
  commit, or test result is current.
- The bootstrap is read-only by default. It must not stage, commit, push, reset,
  clean, or modify project files. Fetch is opt-in.
- Before ending a work session, update the handoff with evidence-backed state,
  unresolved risks, preservation warnings, and the next action.
- A repository script cannot automatically launch from every new ChatGPT chat.
  Never claim otherwise; use a stable startup instruction or an available
  repository connector to load the canonical records.

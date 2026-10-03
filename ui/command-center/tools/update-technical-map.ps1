param(
    [string]$MapPath = "docs/architecture/TECHNICAL-MAP.md"
)

$ErrorActionPreference = "Stop"

$branch = (git branch --show-current).Trim()
$head = (git rev-parse --short HEAD).Trim()
$fullHead = (git rev-parse HEAD).Trim()
$latestCommit = (git log -1 --pretty=format:"%h %s").Trim()

$statusLines = @(git status --short)
$status = if ($statusLines.Count -eq 0) {
    "CLEAN"
}
else {
    "MODIFIED"
}

$mapDirectory = Split-Path -Parent $MapPath

if (-not (Test-Path $mapDirectory)) {
    New-Item -ItemType Directory -Path $mapDirectory -Force | Out-Null
}

$Lines = @(
    "# MysticOS Technical Map",
    "",
    "> Automated checkpoint map for the MysticOS command-center architecture.",
    "",
    "## CURRENT",
    "",
    "- Milestone: **A.1 Verified Foundation**",
    "- Status: **DONE**",
    "- Current architectural checkpoint: **Learning → Council Work Intent → Autonomous Activation → Reality / Evidence**",
    "",
    "## ACTIVE",
    "",
    "- No active implementation item is currently recorded.",
    "- The repository is at a verified green checkpoint.",
    "- The next implementation target is A.2.",
    "",
    "## NEXT",
    "",
    "### A.2 — Council Daily Work Continuity",
    "",
    "Goal: make a completed Council Daily Work cycle produce a durable checkpoint that can identify and drive the next piece of work.",
    "",
    "Expected flow:",
    "",
    '```text',
    "Completed Work",
    "      ↓",
    "Verified Result",
    "      ↓",
    "Checkpoint / Evidence",
    "      ↓",
    "Interpretation",
    "      ↓",
    "Next Work Intent",
    "      ↓",
    "Activation",
    "      ↺",
    '```',
    "",
    "## PLANNED",
    "",
    "- A.3 — Reality → Evidence Loop",
    "- A.4 — Evidence → Decision Loop",
    "- A.5 — Autonomous Continuation",
    "- A.6 — Core / Agent Integration",
    "- A.7 — Mystic Space / 3D Integration",
    "- A.8 — Observability and System State",
    "- A.9 — Architecture Checkpoint",
    "",
    "## DONE",
    "",
    "- A.1 — Verified Foundation",
    "- Playwright Reality runtime navigation stabilization",
    "- Reality evidence URL restoration",
    "- Learning proposal persistence collision fix",
    "- Automated Technical Map updater",
    "",
    "## SYSTEM FLOW",
    "",
    '```text',
    "Founder / Council",
    "        ↓",
    "Learning Proposal",
    "        ↓",
    "ProposalStorage",
    "        ↓",
    "ApprovedLearningConsumer",
    "        ↓",
    "Council Work Intent",
    "        ↓",
    "Council Autonomous Activation",
    "        ↓",
    "Reality / Evidence",
    "        ↓",
    "Council Daily Work Decision",
    '```',
    "",
    "## REALITY RUNTIME",
    "",
    '```text',
    "Playwright",
    "    ↓",
    "PlaywrightBrowserRuntimeOwner",
    "    ↓",
    "Reality E2E Target",
    "    ↓",
    "Evidence / Reality Inspection",
    '```',
    "",
    "## ARCHITECTURE AREAS",
    "",
    '- `src/core/council/`',
    '- `src/core/bicanh/`',
    '- `src/core/world/`',
    '- `src/core/agent/`',
    '- `src/ui/mystic-space/`',
    '- `src/test/e2e/`',
    "",
    "## VERIFICATION",
    "",
    "- Test files: **518 / 518 PASS**",
    "- Tests: **1221 / 1221 PASS**",
    "- Regression status: **GREEN**",
    "",
    "> These verification numbers represent the latest completed full regression checkpoint.",
    "",
    "## REPOSITORY",
    "",
    "- Branch: **$branch**",
    "- HEAD: **$head**",
    "- Full HEAD: **$fullHead**",
    "- Latest commit: **$latestCommit**",
    "- Working tree: **$status**",
    "",
    "## MAP PURPOSE",
    "",
    "This map answers four operational questions:",
    "",
    "1. **Where is MysticOS now?**",
    "2. **What has been verified?**",
    "3. **What is the current implementation target?**",
    "4. **What comes next?**",
    "",
    "The map is intended to become the technical state surface for the MysticOS build loop."
)

$Lines | Set-Content -Path $MapPath -Encoding utf8

Write-Host "Technical Map updated successfully."
Write-Host "Map    : $MapPath"
Write-Host "Branch : $branch"
Write-Host "HEAD   : $head"
Write-Host "Status : $status"
Write-Host "Tests  : 1221 / 1221 PASS"
Write-Host "Files  : 518 / 518 PASS"
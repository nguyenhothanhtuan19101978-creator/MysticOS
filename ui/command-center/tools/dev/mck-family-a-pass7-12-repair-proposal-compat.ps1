$Root = Resolve-Path "."
$Target = Join-Path $Root "src/core/intelligence/code-vision/repair/RepairProposalCompatibility.ts"

Write-Host "=================================================="
Write-Host "MCK-FAMILY-A-PASS7.12"
Write-Host "Repair Proposal Compatibility Layer"
Write-Host "=================================================="


$Dir = Split-Path $Target -Parent

if (!(Test-Path $Dir)) {
    New-Item -ItemType Directory -Force -Path $Dir | Out-Null
}


@'
import {
  RepairProposal,
} from "./RepairProposal";


/**
 * Legacy repair proposal shape.
 *
 * Previous generations used:
 * issue
 * severity
 * summary
 * confidence
 */
export interface LegacyRepairProposalInput {
  id?: string;
  issue?: string;
  severity?: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  strategy?: unknown;
  summary?: string;
  evidence?: unknown[];
  confidence?: {
    score: number;
    level: string;
  };
  approved?: boolean;
}


/**
 * Compatibility boundary between
 * previous Repair Advisor models
 * and current RepairProposal contract.
 */
export function normalizeRepairProposal(
  input: LegacyRepairProposalInput | RepairProposal,
): RepairProposal {

  if (
    "description" in input &&
    "targetFile" in input &&
    "operation" in input
  ) {
    return input as RepairProposal;
  }


  const severity =
    input.severity ?? "MEDIUM";


  const riskScore =
    severity === "CRITICAL"
      ? 0.9
      : severity === "HIGH"
      ? 0.75
      : severity === "MEDIUM"
      ? 0.5
      : 0.25;


  return {
    id:
      input.id ??
      "legacy-repair-proposal",

    description:
      input.summary ??
      input.issue ??
      "Legacy repair proposal",

    targetFile:
      "unknown",

    operation:
      "COMPATIBILITY",

    riskScore,

    impactLevel:
      severity,

    evidence:
      Array.isArray(input.evidence)
        ? input.evidence
        : [],

    approved:
      input.approved ?? false,

    strategy:
      input.strategy,

  } as RepairProposal;
}
'@ | Set-Content `
    -Encoding UTF8 `
    $Target


Write-Host ""
Write-Host "Created:"
Write-Host $Target
Write-Host ""


Write-Host "Running TypeScript verification..."

npx tsc -b --pretty false 2>&1 |
Tee-Object `
    ".\family-a-pass7-12-repair-proposal-compat.txt"


Write-Host ""
Write-Host "=================================================="
Write-Host "PASS7.12 COMPLETE"
Write-Host "Evidence:"
Write-Host "family-a-pass7-12-repair-proposal-compat.txt"
Write-Host "=================================================="
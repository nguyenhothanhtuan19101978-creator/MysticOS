Write-Host "=== MCK-126.6.5.2 EXECUTION EVIDENCE LAYER ===" -ForegroundColor Cyan


$checkpoint = git rev-parse --short HEAD

Write-Host "[CHECK] Checkpoint: $checkpoint"


if ($checkpoint -ne "418260be") {

    throw "ABORT: Unexpected checkpoint. Expected 418260be"

}



$contractPath =
".\src\core\world\constitution\StrategicAwarenessCommandExecutionEvidenceContract.ts"


$providerPath =
".\src\core\world\constitution\StrategicAwarenessCommandExecutionEvidence.ts"



Write-Host "`n=== CREATE CONTRACT ===" -ForegroundColor Yellow


if (!(Test-Path $contractPath)) {


@'
export type StrategicAwarenessExecutionStatus =
  | "ACCEPTED"
  | "EXECUTED"
  | "REJECTED"
  | "FAILED";


export interface StrategicAwarenessCommandExecutionEvidence {

  readonly evidenceId:string;

  readonly commandId:string;

  readonly command:string;

  readonly status:
    StrategicAwarenessExecutionStatus;


  readonly executedAt:number;


  readonly message:string;

}


export interface StrategicAwarenessCommandExecutionEvidenceProvider {

  record(
    evidence:
      StrategicAwarenessCommandExecutionEvidence
  ):
    StrategicAwarenessCommandExecutionEvidence;


  latest():
    readonly StrategicAwarenessCommandExecutionEvidence[];

}
'@ | Set-Content $contractPath


}


Write-Host "[PASS] Contract Materialized"



Write-Host "`n=== CREATE PROVIDER ===" -ForegroundColor Yellow


if (!(Test-Path $providerPath)) {


@'
import type {
  StrategicAwarenessCommandExecutionEvidence,
  StrategicAwarenessCommandExecutionEvidenceProvider
} from "./StrategicAwarenessCommandExecutionEvidenceContract";


export class StrategicAwarenessCommandExecutionEvidenceStore
implements StrategicAwarenessCommandExecutionEvidenceProvider {


private records:
StrategicAwarenessCommandExecutionEvidence[] = [];



record(
evidence:
StrategicAwarenessCommandExecutionEvidence
)
:
StrategicAwarenessCommandExecutionEvidence {


const materialized = {

...evidence,

evidenceId:
evidence.evidenceId ||
crypto.randomUUID(),

executedAt:
evidence.executedAt ||
Date.now()

};


this.records.push(
materialized
);


return materialized;

}



latest()
:
readonly StrategicAwarenessCommandExecutionEvidence[] {

return [
...this.records
];

}


}



export const strategicAwarenessCommandExecutionEvidence =
new StrategicAwarenessCommandExecutionEvidenceStore();
'@ | Set-Content $providerPath


}


Write-Host "[PASS] Provider Materialized"



Write-Host "`n=== CONSTITUTION BOUNDARY CHECK ===" -ForegroundColor Cyan


Select-String `
-Path $contractPath,$providerPath `
-Pattern "RuntimeStrategicPlanningEngine|RuntimeEventStream|WorldEngine"



Write-Host "`n=== BUILD ===" -ForegroundColor Cyan


npm run build


if ($LASTEXITCODE -ne 0) {

throw "BUILD FAILED - NO COMMIT"

}



Write-Host "`n[PASS] BUILD COMPLETE" -ForegroundColor Green



Write-Host "`n=== STATUS ===" -ForegroundColor Cyan


git status --short



Write-Host "`n=== MCK-126.6.5.2 READY FOR COMMIT ===" -ForegroundColor Green
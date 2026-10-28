Write-Host ""
Write-Host "=== MCK-FOUNDER-EXPERIENCE-005.2-TSC-HARDENING-PASS-4 ==="
Write-Host "Final Type and Runtime Repair"
Write-Host ""

$root = Resolve-Path "."


function FixFile($path,$rules){

    if(!(Test-Path $path)){
        return
    }

    $full = Join-Path $root $path
    $text = Get-Content $full -Raw
    $old = $text


    foreach($r in $rules.GetEnumerator()){
        $text = $text -replace $r.Key,$r.Value
    }


    if($text -ne $old){
        Set-Content $full $text -Encoding UTF8
        Write-Host "[UPDATED] $full"
    }
}


# runtime references

$files = @(
"src/core/founder/continuity/FounderContinuityBridge.ts",
"src/core/founder/continuity/FounderContinuityConnector.ts",
"src/core/founder/continuity/FounderContinuityRuntime.ts",
"src/experience/founder-command-surface/asset-control/FounderAssetControl.ts",
"src/experience/founder-command-surface/command-runtime/FounderCommandRuntime.ts",
"src/experience/founder-command-surface/decision-control/FounderDecisionControl.ts",
"src/experience/founder-command-surface/experience-runtime/FounderExperienceRuntime.ts",
"src/experience/founder-command-surface/unified-control/FounderUnifiedControl.ts"
)


foreach($f in $files){

FixFile $f @{
    "\bruntime\s*\."="this.runtime."
    "\bbridge\s*\."="this.bridge."
    "\bstate\s*\."="this.state."
}

}


# export type repair

Get-ChildItem `
"src/experience/founder-command-surface" `
-Recurse `
-Filter index.ts |
ForEach-Object {

$text = Get-Content $_.FullName -Raw
$old = $text

$text = $text -replace `
"export \{(\s*)(Founder.*State)(\s*)\}",
"export type {$1$2$3}"

if($text -ne $old){
Set-Content $_.FullName $text -Encoding UTF8
Write-Host "[EXPORT TYPE] $($_.FullName)"
}

}


Write-Host ""
Write-Host "=== PASS 4 COMPLETE ==="
Write-Host ""

npm run build
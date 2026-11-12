[CmdletBinding()]
param(
    [Parameter(Mandatory = $true, Position = 0)]
    [string]$WorkbookPath
)

$ErrorActionPreference = "Stop"

$sourceItem = Get-Item -LiteralPath $WorkbookPath
if ($sourceItem.PSIsContainer) {
    throw "WorkbookPath must point to an .xlsx file."
}
if ($sourceItem.Extension -ne ".xlsx") {
    throw "Only .xlsx input is supported by this audit."
}

$commandCenterRoot = (Resolve-Path (Join-Path $PSScriptRoot "../..")).Path
$nodeExe = (Get-Command node -ErrorAction Stop).Source
$workDirectory = Join-Path ([System.IO.Path]::GetTempPath()) ("MysticOS-XLSX-Audit-" + [guid]::NewGuid().ToString("N"))
New-Item -ItemType Directory -Path $workDirectory | Out-Null

$roundTripPath = Join-Path $workDirectory "roundtrip.xlsx"
$reportPath = Join-Path $workDirectory "audit-report.json"

$nodeCode = @'
import { readFile, writeFile } from "node:fs/promises";
import ExcelJS from "exceljs";

const [sourcePath, outputPath] = process.argv.slice(2);
if (!sourcePath || !outputPath) {
  throw new Error("Expected source and output paths.");
}

const input = await readFile(sourcePath);
const workbook = new ExcelJS.Workbook();
await workbook.xlsx.load(input);
const output = await workbook.xlsx.writeBuffer();
await writeFile(outputPath, Buffer.from(output));

let formulaCount = 0;
let commentCount = 0;
let imageCount = 0;
const worksheetStates = { visible: 0, hidden: 0, veryHidden: 0, other: 0 };

for (const worksheet of workbook.worksheets) {
  const state = worksheet.state;
  if (state in worksheetStates) worksheetStates[state]++;
  else worksheetStates.other++;

  imageCount += worksheet.getImages().length;
  worksheet.eachRow({ includeEmpty: false }, row => {
    row.eachCell({ includeEmpty: false }, cell => {
      if (cell.type === ExcelJS.ValueType.Formula || cell.type === ExcelJS.ValueType.SharedString) {
        if (cell.value && typeof cell.value === "object" && "formula" in cell.value) formulaCount++;
      }
      if (cell.note) commentCount++;
    });
  });
}

process.stdout.write(JSON.stringify({
  worksheets: workbook.worksheets.length,
  worksheetStates,
  formulas: formulaCount,
  comments: commentCount,
  images: imageCount,
  inputBytes: input.byteLength,
  outputBytes: output.byteLength
}));
'@

try {
    Push-Location $commandCenterRoot
    try {
        $nodeScriptPath = Join-Path $commandCenterRoot (".mysticos-exceljs-audit-" + [guid]::NewGuid().ToString("N") + ".mjs")
        try {
            Set-Content -LiteralPath $nodeScriptPath -Value $nodeCode -Encoding UTF8

            # Keep the temporary ESM entrypoint under command-center so Node
            # resolves exceljs from this project's node_modules directory.
            $nodeOutput = & $nodeExe $nodeScriptPath $sourceItem.FullName $roundTripPath
            if ($LASTEXITCODE -ne 0) {
                throw "ExcelJS round-trip failed with exit code $LASTEXITCODE."
            }
        }
        finally {
            if (Test-Path -LiteralPath $nodeScriptPath) {
                Remove-Item -LiteralPath $nodeScriptPath -Force
            }
        }
    }
    finally {
        Pop-Location
    }

    Add-Type -AssemblyName System.IO.Compression
    Add-Type -AssemblyName System.IO.Compression.FileSystem
    Add-Type -AssemblyName System.Security

    function Get-ZipEntryHashes {
        param([string]$Path)

        $archive = [System.IO.Compression.ZipFile]::OpenRead($Path)
        $hashAlgorithm = [System.Security.Cryptography.SHA256]::Create()
        $result = @{}
        try {
            foreach ($entry in $archive.Entries) {
                if ([string]::IsNullOrEmpty($entry.Name)) { continue }
                $stream = $entry.Open()
                try {
                    $hash = [BitConverter]::ToString($hashAlgorithm.ComputeHash($stream)).Replace("-", "").ToLowerInvariant()
                }
                finally {
                    $stream.Dispose()
                }
                $result[$entry.FullName] = $hash
            }
        }
        finally {
            $hashAlgorithm.Dispose()
            $archive.Dispose()
        }
        return $result
    }

    $before = Get-ZipEntryHashes -Path $sourceItem.FullName
    $after = Get-ZipEntryHashes -Path $roundTripPath

    $added = @()
    $removed = @()
    $changed = @()
    $unchangedCount = 0

    foreach ($name in $before.Keys) {
        if (-not $after.ContainsKey($name)) {
            $removed += $name
        }
        elseif ($before[$name] -ne $after[$name]) {
            $changed += $name
        }
        else {
            $unchangedCount++
        }
    }
    foreach ($name in $after.Keys) {
        if (-not $before.ContainsKey($name)) {
            $added += $name
        }
    }

    $criticalPattern = '^(xl/externalLinks/|xl/ctrlProps/|xl/worksheets/|xl/drawings/|xl/media/|xl/comments|xl/styles\.xml$|xl/workbook\.xml$|xl/calcChain\.xml$|xl/printerSettings/|customXml/)'
    $criticalRemoved = @($removed | Where-Object { $_ -match $criticalPattern } | Sort-Object)
    $criticalChanged = @($changed | Where-Object { $_ -match $criticalPattern } | Sort-Object)
    $criticalAdded = @($added | Where-Object { $_ -match $criticalPattern } | Sort-Object)

    $nodeSummary = $nodeOutput | ConvertFrom-Json
    $report = [ordered]@{
        audit = "MysticOS Excel Center real-workbook package round-trip"
        method = "Read original; load and serialize with ExcelJS to a separate temporary XLSX; compare uncompressed OOXML package-part SHA-256 hashes."
        originalModified = $false
        originalBytes = $sourceItem.Length
        roundTripBytes = (Get-Item -LiteralPath $roundTripPath).Length
        excelJsModel = $nodeSummary
        package = [ordered]@{
            originalParts = $before.Count
            roundTripParts = $after.Count
            unchangedParts = $unchangedCount
            changedParts = @($changed | Sort-Object)
            removedParts = @($removed | Sort-Object)
            addedParts = @($added | Sort-Object)
        }
        criticalParts = [ordered]@{
            changed = $criticalChanged
            removed = $criticalRemoved
            added = $criticalAdded
        }
        roundTripFile = $roundTripPath
    }

    $report | ConvertTo-Json -Depth 8 | Set-Content -LiteralPath $reportPath -Encoding UTF8

    Write-Host ""
    Write-Host "MYSTICOS XLSX REAL-WORKBOOK AUDIT"
    Write-Host "Original modified: NO"
    Write-Host "Original bytes: $($report.originalBytes)"
    Write-Host "Round-trip bytes: $($report.roundTripBytes)"
    Write-Host "OOXML parts: before=$($before.Count), after=$($after.Count), unchanged=$unchangedCount"
    Write-Host "OOXML changed=$($changed.Count), removed=$($removed.Count), added=$($added.Count)"
    Write-Host "Critical parts changed=$($criticalChanged.Count), removed=$($criticalRemoved.Count), added=$($criticalAdded.Count)"
    Write-Host ""
    Write-Host "Critical changed parts:"
    if ($criticalChanged.Count -eq 0) { Write-Host "  (none)" }
    else { $criticalChanged | ForEach-Object { Write-Host "  $_" } }
    Write-Host "Critical removed parts:"
    if ($criticalRemoved.Count -eq 0) { Write-Host "  (none)" }
    else { $criticalRemoved | ForEach-Object { Write-Host "  $_" } }
    Write-Host "Critical added parts:"
    if ($criticalAdded.Count -eq 0) { Write-Host "  (none)" }
    else { $criticalAdded | ForEach-Object { Write-Host "  $_" } }
    Write-Host ""
    Write-Host "Metadata-only report: $reportPath"
    Write-Host "Round-trip copy (DO NOT replace original): $roundTripPath"
    Write-Host "No cell values or worksheet names were written to the report."
}
catch {
    Write-Error $_
    Write-Host "Audit workspace retained for inspection: $workDirectory"
    exit 1
}

$ErrorActionPreference="Stop"


$file =
"src/ui/temple/components/TempleShell.tsx"


$evidence =
"evidence/MCK-TEMPLE-LIVING-INTERFACE-ACTIVATION-001"


New-Item `
$evidence `
-ItemType Directory `
-Force |
Out-Null


$content =
Get-Content $file -Raw



$result =
[PSCustomObject]@{


File =
$file


Exists =
(Test-Path $file)


HasProps =
($content -match "props|Props")


HasChildren =
($content -match "children|Children")


HasState =
($content -match "State|state")


HasRuntime =
($content -match "Runtime|runtime")


HasProjection =
($content -match "Projection|projection")


HasTextOutput =
($content -match "text|Text|span|div")


}



$result |
ConvertTo-Json -Depth 5 |
Out-File `
"$evidence/temple-interface-analysis.json" `
-Encoding utf8



@"

# MCK-TEMPLE-LIVING-INTERFACE-ACTIVATION-001

STATUS:
COMPLETED

PURPOSE:

Audit Temple interface activation point.

RULE:

No new architecture created.

TARGET:

TempleShell rendering boundary.

NEXT:

Temple Living Interface Binding.

"@ |
Out-File `
"$evidence/audit-summary.md" `
-Encoding utf8
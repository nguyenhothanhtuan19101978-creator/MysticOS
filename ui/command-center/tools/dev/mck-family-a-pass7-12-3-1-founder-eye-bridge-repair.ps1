$ErrorActionPreference="Stop"

Write-Host "=============================================="
Write-Host "MCK FAMILY A PASS7.12.3.1"
Write-Host "FOUNDER EYE BRIDGE REPAIR"
Write-Host "=============================================="


$file =
"src/core/intelligence/founder/FounderEyeBridge.ts"


if(!(Test-Path $file)){
    throw "Missing $file"
}


$content =
Get-Content $file -Raw


# Remove broken appended block
$content =
$content -replace
"(?s)\s*createSignal\([\s\S]*?\}\s*$",
""


# Insert before final class closing brace

$method=@'

    createSignal(
        payload: unknown
    ){

        return {
            id:
                `signal-${Date.now()}`,

            payload,

            createdAt:
                Date.now()
        };

    }

'@


$index =
$content.LastIndexOf("}")


if($index -lt 0){
    throw "Class closing brace not found"
}


$content =
$content.Insert(
    $index,
    $method
)


Set-Content `
-Path $file `
-Value $content `
-Encoding UTF8


Write-Host "patched:"
Write-Host $file -ForegroundColor Green


Write-Host "=============================================="
Write-Host "RUN TSC"
Write-Host "=============================================="
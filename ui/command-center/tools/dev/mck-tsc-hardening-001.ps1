$root = (Get-Location).Path
if(
    !(Test-Path "$root\src")
){

    Write-Host "ERROR: Not command-center root"
    exit 1

}


$targets = @(
    "src/core/founder/continuity",
    "src/experience/founder-command-surface"
)



Write-Host ""
Write-Host "=== MCK-FOUNDER-EXPERIENCE-005.2-TSC-HARDENING ==="
Write-Host "TypeScript Strict Compatibility Cleanup"
Write-Host ""


$files = foreach ($target in $targets) {

    Get-ChildItem `
        -Path (Join-Path $root $target) `
        -Recurse `
        -Include *.ts,*.tsx

}



foreach ($file in $files) {


    $content =
        Get-Content `
            $file.FullName `
            -Raw



    $original = $content



    #
    # import type cleanup
    #

    $content =
        [regex]::Replace(
            $content,
            'import\s*\{\s*([A-Za-z0-9_\s,]+)\s*\}\s*from',
            {
                param($m)

                $names =
                    $m.Groups[1].Value


                if(
                    $names -match "State|Context|Model|View|Intent|Event|Signal|Action|Command"
                ){

                    return (
                        "import type {" +
                        $names +
                        "} from"
                    )

                }


                return $m.Value

            }
        )



    #
    # export type cleanup
    #

    $content =
        [regex]::Replace(
            $content,
            'export\s*\{\s*([A-Za-z0-9_]+)\s*\}\s*from',
            {
                param($m)

                $name =
                    $m.Groups[1].Value


                if(
                    $name -match "State|Context|Model|View|Intent|Event|Signal|Action|Command"
                ){

                    return (
                        "export type {" +
                        $name +
                        "} from"
                    )

                }


                return $m.Value

            }
        )



    if(
        $content -ne $original
    ){

        Set-Content `
            -Path $file.FullName `
            -Value $content `
            -Encoding UTF8


        Write-Host `
            "[UPDATED]" `
            $file.FullName

    }

}



Write-Host ""
Write-Host "=== CLEANUP COMPLETE ==="
Write-Host ""


Write-Host "Running TypeScript validation..."

Set-Location $root


npx tsc --noEmit
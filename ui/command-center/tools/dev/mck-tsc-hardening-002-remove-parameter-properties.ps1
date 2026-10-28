$root = (Get-Location).Path


Write-Host ""
Write-Host "=== MCK-FOUNDER-EXPERIENCE-005.2-TSC-HARDENING-PASS-2 ==="
Write-Host "Remove TypeScript Parameter Properties"
Write-Host ""


if (!(Test-Path "$root\src")) {

    Write-Host "ERROR: Not command-center root"
    exit 1

}



$targets = @(
    "src/core/founder/continuity",
    "src/experience/founder-command-surface"
)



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


    $original =
        $content



    #
    # Detect constructor parameter properties
    #
    # private xxx: Type
    # protected xxx: Type
    # public xxx: Type
    #


    $matches =
        [regex]::Matches(
            $content,
            'constructor\s*\(\s*(private|protected|public)\s+([A-Za-z0-9_]+)\s*:\s*([A-Za-z0-9_<>\[\]| ]+)'
        )



    foreach ($match in $matches) {


        $modifier =
            $match.Groups[1].Value


        $name =
            $match.Groups[2].Value


        $type =
            $match.Groups[3].Value.Trim()



        #
        # Add class property before constructor
        #

        $property =
@"

  ${modifier} ${name}:
    ${type};


"@



        $content =
            $content -replace `
            "export class ([A-Za-z0-9_]+)\s*\{",
            "export class `$1 {`n$property"



        #
        # Replace constructor parameter
        #

        $content =
            $content -replace `
            "(constructor\s*\()\s*(private|protected|public)\s+$name\s*:\s*$type",
            "`$1`n    ${name}: ${type}"

        #
        # Add assignment
        #

        $content =
            $content -replace `
            "\)\s*\{",
            ") {`n`n    this.$name = $name;"

    }



    if ($content -ne $original) {


        Set-Content `
            -Path $file.FullName `
            -Value $content `
            -Encoding UTF8



        Write-Host "[UPDATED]" $file.FullName

    }

}



Write-Host ""
Write-Host "=== PASS 2 COMPLETE ==="
Write-Host ""


Write-Host "Running TypeScript validation..."

npx tsc --noEmit

function Get-TechnicalMapIntentField {
    param(
        [string[]]$Lines,
        [string]$FieldName
    )

    $StartIndex = -1
    $FieldPattern = "^\s*-\s*$([regex]::Escape($FieldName))\s*:\s*"

    for ($Index = 0; $Index -lt $Lines.Count; $Index++) {
        if ($Lines[$Index] -match $FieldPattern) {
            $StartIndex = $Index
            break
        }
    }

    if ($StartIndex -lt 0) {
        return ""
    }

    $Value = (
        $Lines[$StartIndex] -replace $FieldPattern, ""
    ).Trim()

    # Preserve the existing single-line field behavior.
    if ($FieldName -ne "Statement") {
        return (
            $Value -replace "\*\*", "" -replace '"', ""
        ).Trim()
    }

    # Statement is a Markdown block, not a single-line value.
    $Parts = @()

    if (-not [string]::IsNullOrWhiteSpace($Value)) {
        $Parts += $Value
    }

    for (
        $Index = $StartIndex + 1;
        $Index -lt $Lines.Count;
        $Index++
    ) {
        $Line = $Lines[$Index]

        if ($Line -match '^\s*#{1,6}\s+') {
            break
        }

        if (
            $Line -match '^\s*-\s*(Status|ID|Priority|Statement|Desired Outcome)\s*:'
        ) {
            break
        }

        $Parts += $Line.Trim()
    }

    return ($Parts -join "`n").Trim()
}

function Get-TechnicalMapIntentState {
    param(
        [string]$IntentPath
    )

    $State = "NOT_DEFINED"

    $IntentId = ""
    $Priority = ""
    $Statement = ""
    $DesiredOutcome = ""

    $RequiredBoundaries = @()

    if (Test-Path $IntentPath) {

        $Lines = @(
            Get-Content `
                -Path $IntentPath `
                -ErrorAction SilentlyContinue
        )

        $Status = Get-TechnicalMapIntentField `
            -Lines $Lines `
            -FieldName "Status"

        $IntentId = Get-TechnicalMapIntentField `
            -Lines $Lines `
            -FieldName "ID"

        $Priority = Get-TechnicalMapIntentField `
            -Lines $Lines `
            -FieldName "Priority"

        $Statement = Get-TechnicalMapIntentField `
            -Lines $Lines `
            -FieldName "Statement"

        $DesiredOutcome = Get-TechnicalMapIntentField `
            -Lines $Lines `
            -FieldName "Desired Outcome"

        $InBoundarySection = $false

        foreach ($Line in $Lines) {

            if (
                $Line -match "^\s*##\s+REQUIRED BOUNDARIES\s*$"
            ) {
                $InBoundarySection = $true
                continue
            }

            if (
                $InBoundarySection -and
                $Line -match "^\s*##\s+"
            ) {
                $InBoundarySection = $false
                continue
            }

            if (
                $InBoundarySection -and
                $Line -match "^\s*-\s+(.+?)\s*$"
            ) {
                $Boundary = $Matches[1].Trim()

                if (
                    $Boundary -ne "" -and
                    $Boundary -notmatch "^Founder may explicitly"
                ) {
                    $RequiredBoundaries += $Boundary
                }
            }
        }

        $RequiredBoundaries = @(
            $RequiredBoundaries |
            Sort-Object -Unique
        )

        switch ($Status.ToUpperInvariant()) {

            "ACTIVE" {
                if (
                    -not [string]::IsNullOrWhiteSpace($Statement)
                ) {
                    $State = "ACTIVE"
                }
                else {
                    $State = "DRAFT"
                    $Statement = (
                        "Founder Intent is marked ACTIVE but has no statement."
                    )
                }
            }

            "DRAFT" {
                $State = "DRAFT"

                if (
                    [string]::IsNullOrWhiteSpace($Statement)
                ) {
                    $Statement = (
                        "Founder Intent draft exists without a statement."
                    )
                }
            }

            "SUPERSEDED" {
                $State = "SUPERSEDED"
            }

            "DEFINED" {
                $State = "DEFINED"

                if (
                    [string]::IsNullOrWhiteSpace($Statement)
                ) {
                    $Statement = (
                        "Founder Intent is marked DEFINED but has no statement."
                    )
                }
            }

            default {
                $State = "NOT_DEFINED"

                if (
                    [string]::IsNullOrWhiteSpace($Statement)
                ) {
                    $Statement = (
                        "Founder Intent source exists, but no active statement is defined."
                    )
                }
            }
        }
    }
    else {
        $Statement = (
            "Founder Intent source does not exist."
        )
    }

    return [ordered]@{
        Path = $IntentPath

        State = $State
        ID = $IntentId
        Priority = $Priority
        Statement = $Statement
        DesiredOutcome = $DesiredOutcome

        RequiredBoundaries = @(
            $RequiredBoundaries
        )
    }
}
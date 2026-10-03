function Test-TechnicalMapVerificationFile {
    param(
        [string]$File
    )

    $Normalized = (
        $File -replace "\\", "/"
    ).Trim()

return (
    $Normalized -match "(^|/)docs/" -or
    $Normalized -match "(^|/)tools/update-technical-map\.ps1$" -or
    $Normalized -match "(^|/)tools/technical-map/" -or
    $Normalized -match "(^|/)\.githooks/" -or
    $Normalized -match "(^|/)\.gitignore$" -or
    $Normalized -match "\.(md|txt)$"
)
}

function Get-TechnicalMapVerificationState {
    param(
        [string]$RepoRoot,
        [hashtable]$Config,
        [hashtable]$Repository
    )

    $PostVerificationCommits = @(
        git log `
            "$($Config.VerifiedCommit)..HEAD" `
            --pretty=format:"%H"
    )

    $PostVerificationCodeChanges = @()

    foreach ($CommitHash in $PostVerificationCommits) {

        $CommitFiles = @(
            git diff-tree `
                --no-commit-id `
                --name-only `
                -r `
                $CommitHash
        )

        foreach ($File in $CommitFiles) {

            if (
                -not (
                    Test-TechnicalMapVerificationFile $File
                )
            ) {
                $PostVerificationCodeChanges += (
                    $File -replace "\\", "/"
                )
            }
        }
    }

    $PostVerificationCodeChanges = @(
        $PostVerificationCodeChanges |
        Sort-Object -Unique
    )

    $CodeBaselineUnchanged = (
        $PostVerificationCodeChanges.Count -eq 0
    )

    $State = if (
        $Repository.Head -eq (
            git -C $RepoRoot rev-parse --short $Config.VerifiedCommit
        ).Trim()
    ) {
        "CURRENT"
    }
    elseif ($CodeBaselineUnchanged) {
        "CURRENT_CODE_BASELINE"
    }
    else {
        "HISTORICAL"
    }

    $Scope = if (
        $Repository.Head -eq (
            git rev-parse --short $Config.VerifiedCommit
        ).Trim()
    ) {
        "HEAD matches verified checkpoint"
    }
    elseif ($CodeBaselineUnchanged) {
        "verified code baseline remains unchanged; later changes are documentation/tooling only"
    }
    else {
        "code changes exist after verified checkpoint"
    }

    $RegressionRequired = if (
        $PostVerificationCodeChanges.Count -gt 0
    ) {
        "YES"
    }
    else {
        "NO"
    }

    return [ordered]@{
        State = $State
        Scope = $Scope
        RegressionRequired = $RegressionRequired

        VerifiedCommit = $Config.VerifiedCommit
        VerifiedTestFiles = $Config.VerifiedTestFiles
        VerifiedTests = $Config.VerifiedTests

        PostVerificationCommits = $PostVerificationCommits
        PostVerificationCodeChanges = $PostVerificationCodeChanges
    }
}
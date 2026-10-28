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
    $PostVerificationCodeChangeEvidence = @()

    foreach ($CommitHash in $PostVerificationCommits) {

        $CommitMessage = (
            git show -s --format="%s" $CommitHash
        ).Trim()

        $ShortCommit = (
            git rev-parse --short $CommitHash
        ).Trim()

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
    $NormalizedFile = (
        $File -replace "\\", "/"
    )

    $PostVerificationCodeChanges += $NormalizedFile

    $PostVerificationCodeChangeEvidence += [pscustomobject][ordered]@{
        Commit = $CommitHash
        ShortCommit = $ShortCommit
        Message = $CommitMessage
        File = $NormalizedFile
        Classification = if (
            $NormalizedFile -match "(^|/)scripts/(format-changed\.mjs|verify\.ps1)$" -or
            $NormalizedFile -match "(^|/)scripts/council/.*\.ps1$" -or
            $NormalizedFile -match "(^|/)\.github/workflows/.*\.yml$" -or
            $NormalizedFile -match "(^|/)(package\.json|eslint\.config\.js|tsconfig[^/]*\.json|vite\.config\.ts|vitest\.e2e\.config\.ts|\.nvmrc)$"
        ) {
            "TOOLING_CODE"
        }
        else {
            "RUNTIME_CODE"
        }
    }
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
                PostVerificationCodeChangeEvidence = (
            $PostVerificationCodeChangeEvidence
        )
    }
}
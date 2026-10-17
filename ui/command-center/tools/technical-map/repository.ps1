function Normalize-TechnicalMapPath {
    param(
        [string]$Path
    )

    return ($Path -replace "\\", "/").Trim()
}

function Test-TechnicalMapDocumentationOrTooling {
    param(
        [string]$File
    )

    $Normalized = Normalize-TechnicalMapPath $File

return (
    $Normalized -match "(^|/)docs/" -or
    $Normalized -match "(^|/)tools/update-technical-map\.ps1$" -or
    $Normalized -match "(^|/)tools/technical-map/" -or
    $Normalized -match "(^|/)\.githooks/" -or
    $Normalized -match "(^|/)\.gitignore$" -or
    $Normalized -match "\.(md|txt)$"
)
}

function Get-TechnicalMapStatusPath {
    param(
        [string]$StatusLine
    )

    if (
        [string]::IsNullOrWhiteSpace($StatusLine) -or
        $StatusLine.Length -lt 4
    ) {
        return $null
    }

    $Path = $StatusLine.Substring(3).Trim()

    if ($Path -match " -> ") {
        $Path = ($Path -split " -> ")[-1]
    }

    return Normalize-TechnicalMapPath $Path
}

function Get-TechnicalMapRepositoryState {
    param(
        [string]$RepoRoot
    )

    $Branch = (
        git branch --show-current | Out-String
    ).Trim()

    if ([string]::IsNullOrWhiteSpace($Branch)) {
        $Branch = "(detached HEAD)"
    }

    $Head = (
        git rev-parse --short HEAD
    ).Trim()

    $FullHead = (
        git rev-parse HEAD
    ).Trim()

    $LatestCommit = (
       git log -1 --pretty=format:"%h %s"
    ).Trim()

    $StatusLines = @(
        git status --short --untracked-files=all
    )

    # The generated map records repository state. Counting the map itself
    # makes its own write look like a repository change on every subsequent
    # run, so exclude only that exact tracked artifact from the state snapshot.
    # Git may report paths relative to either the current directory or the
    # work-tree root (for example, docs/... or ui/command-center/docs/...).
    # Recognize both exact forms; do not broadly exclude unrelated files.
    $MapRelativePath = "docs/architecture/TECHNICAL-MAP.md"
    $GitPrefix = (
        git -C $RepoRoot rev-parse --show-prefix
    ).Trim() -replace "\\", "/"
    $MapRepositoryPath = if (
        [string]::IsNullOrWhiteSpace($GitPrefix)
    ) {
        $MapRelativePath
    }
    else {
        Normalize-TechnicalMapPath (
            Join-Path $GitPrefix $MapRelativePath
        )
    }
    $MapStatusPaths = @(
        $MapRelativePath
        $MapRepositoryPath
    ) | Select-Object -Unique

    # Git may report status paths relative to the current directory or
    # the repository root. Exclude only the generated Technical Map artifact,
    # matching its exact path or exact repository-relative suffix. Do not
    # suppress other files under docs/architecture.
    $NormalizedMapStatusPath = Normalize-TechnicalMapPath $MapRelativePath
    $RelevantStatusLines = @(
        $StatusLines | Where-Object {
            $StatusPath = Get-TechnicalMapStatusPath $_
            if ([string]::IsNullOrWhiteSpace($StatusPath)) {
                $false
            }
            else {
                $NormalizedStatusPath = Normalize-TechnicalMapPath $StatusPath
                $IsGeneratedMap = (
                    $NormalizedStatusPath -in $MapStatusPaths -or
                    $NormalizedStatusPath -eq $NormalizedMapStatusPath -or
                    $NormalizedStatusPath.EndsWith(
                        "/" + $NormalizedMapStatusPath,
                        [System.StringComparison]::OrdinalIgnoreCase
                    )
                )
                -not $IsGeneratedMap
            }
        }
    )

    $ChangedFiles = @(
        $RelevantStatusLines |
        ForEach-Object {
            Get-TechnicalMapStatusPath $_
        } |
        Where-Object {
            -not [string]::IsNullOrWhiteSpace($_)
        }
    )

    $CodeChanges = @(
        $ChangedFiles |
        Where-Object {
            -not (Test-TechnicalMapDocumentationOrTooling $_)
        }
    )

    $DocumentationOnly = (
        $RelevantStatusLines.Count -gt 0 -and
        $CodeChanges.Count -eq 0
    )

    $WorkingTreeState = if (
        $RelevantStatusLines.Count -eq 0
    ) {
        "CLEAN"
    }
    else {
        "MODIFIED"
    }

    return [ordered]@{
        Branch = $Branch
        Head = $Head
        FullHead = $FullHead
        LatestCommit = $LatestCommit

        StatusLines = $StatusLines
        RelevantStatusLines = $RelevantStatusLines
        ChangedFiles = $ChangedFiles
        CodeChanges = $CodeChanges

        WorkingTreeState = $WorkingTreeState
        DocumentationOnly = $DocumentationOnly
    }
}
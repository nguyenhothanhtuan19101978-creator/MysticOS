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

    # Resolve the actual Git work-tree root. The Technical Map project is a
    # nested directory in some worktrees, so status paths must be collected and
    # compared using one stable root-relative coordinate system.
    $GitRoot = (
        git -C $RepoRoot rev-parse --show-toplevel
    ).Trim() -replace "\\", "/"

    if ([string]::IsNullOrWhiteSpace($GitRoot)) {
        throw "Unable to resolve Git work-tree root from: $RepoRoot"
    }

    $StatusLines = @(
        git -C $GitRoot status --short --untracked-files=all
    )

    # Convert the generated map path to a Git-root-relative path. RepoRoot is
    # the command-center project root, which may be nested under GitRoot.
    $NormalizedGitRoot = $GitRoot.TrimEnd("/")
    $NormalizedRepoRoot = (
        (Resolve-Path -LiteralPath $RepoRoot).Path -replace "\\", "/"
    ).TrimEnd("/")

    if (
        $NormalizedRepoRoot.Equals(
            $NormalizedGitRoot,
            [System.StringComparison]::OrdinalIgnoreCase
        )
    ) {
        $ProjectPrefix = ""
    }
    elseif (
        $NormalizedRepoRoot.StartsWith(
            $NormalizedGitRoot + "/",
            [System.StringComparison]::OrdinalIgnoreCase
        )
    ) {
        $ProjectPrefix = $NormalizedRepoRoot.Substring(
            $NormalizedGitRoot.Length + 1
        ) + "/"
    }
    else {
        throw "Technical Map project root is outside the Git work-tree: $RepoRoot"
    }

    $MapRelativePath = Normalize-TechnicalMapPath (
        $ProjectPrefix + "docs/architecture/TECHNICAL-MAP.md"
    )

    # git status was explicitly run at GitRoot, so its paths are relative to
    # that root. Exclude only the generated map itself; other modified files
    # remain visible to the repository-state calculation.
    $RelevantStatusLines = @(
        $StatusLines | Where-Object {
            $StatusPath = Get-TechnicalMapStatusPath $_
            if ([string]::IsNullOrWhiteSpace($StatusPath)) {
                $false
            }
            else {
                $NormalizedStatusPath = Normalize-TechnicalMapPath $StatusPath
                $IsGeneratedMap = [string]::Equals(
                    $NormalizedStatusPath,
                    $MapRelativePath,
                    [System.StringComparison]::OrdinalIgnoreCase
                )
                if ($IsGeneratedMap) {
                    $false
                }
                else {
                    $true
                }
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
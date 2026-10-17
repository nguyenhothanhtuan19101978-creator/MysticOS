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
        git branch --show-current
    ).Trim()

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
    # Keep all other status entries (including other docs/tooling changes).
    $MapRelativePath = "docs/architecture/TECHNICAL-MAP.md"
    $RelevantStatusLines = @(
        $StatusLines | Where-Object {
            $StatusPath = Get-TechnicalMapStatusPath $_
            $StatusPath -ne $MapRelativePath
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
$ErrorActionPreference = "Stop"


# ------------------------------------------------------------------
# Project paths
# ------------------------------------------------------------------

$projectRoot =
    Split-Path `
        (Split-Path `
            $PSScriptRoot `
            -Parent) `
        -Parent


$projectRoot =
    [System.IO.Path]::GetFullPath(
        $projectRoot
    ).TrimEnd(
        '\'
    )


$toolsRoot =
    Join-Path `
        $projectRoot `
        "tools\dev"


$outputPath =
    Join-Path `
        $projectRoot `
        "src\core\memory\MysticMemoryToolRegistry.generated.ts"


if (
    -not (
        Test-Path `
            $projectRoot
    )
) {

    throw `
        "Project root not found: $projectRoot"

}


if (
    -not (
        Test-Path `
            $toolsRoot
    )
) {

    throw `
        "tools/dev not found: $toolsRoot"

}


# ------------------------------------------------------------------
# Relative path helper
# Compatible with older PowerShell / .NET environments.
# ------------------------------------------------------------------

function Get-ProjectRelativePath {

    param(

        [Parameter(Mandatory)]
        [string]
        $FullPath

    )


    $normalizedProjectRoot =
        $projectRoot.TrimEnd(
            '\'
        ) + "\"


    $normalizedFullPath =
        [System.IO.Path]::GetFullPath(
            $FullPath
        )


    if (
        $normalizedFullPath.StartsWith(
            $normalizedProjectRoot,
            [System.StringComparison]::OrdinalIgnoreCase
        )
    ) {

        return (
            $normalizedFullPath.Substring(
                $normalizedProjectRoot.Length
            ).Replace(
                "\",
                "/"
            )
        )

    }


    return $normalizedFullPath.Replace(
        "\",
        "/"
    )

}


# ------------------------------------------------------------------
# Category discovery
# ------------------------------------------------------------------

function Get-ToolCategory {

    param(

        [Parameter(Mandatory)]
        [string]
        $RelativePath

    )


    $normalized =
        $RelativePath.ToLowerInvariant()


    if (
        $normalized -match "founder"
    ) {
        return "FOUNDER"
    }


    if (
        $normalized -match
        "bicanh|evidence|proof"
    ) {
        return "EVIDENCE"
    }


    if (
        $normalized -match "memory"
    ) {
        return "MEMORY"
    }


    if (
        $normalized -match "reality"
    ) {
        return "REALITY"
    }


    if (
        $normalized -match "spatial-render"
    ) {
        return "SPATIAL_RENDER"
    }


    if (
        $normalized -match "spatial"
    ) {
        return "SPATIAL"
    }


    if (
        $normalized -match "temple"
    ) {
        return "TEMPLE"
    }


    if (
        $normalized -match "ui"
    ) {
        return "UI"
    }


    if (
        $normalized -match "eye"
    ) {
        return "MYSTIC_EYES"
    }


    if (
        $normalized -match "brain"
    ) {
        return "BRAIN"
    }


    if (
        $normalized -match "governance"
    ) {
        return "GOVERNANCE"
    }


    if (
        $normalized -match "architect"
    ) {
        return "ARCHITECTURE"
    }


    if (
        $normalized -match "automation"
    ) {
        return "AUTOMATION"
    }


    if (
        $normalized -match "generator"
    ) {
        return "GENERATORS"
    }


    if (
        $normalized -match "family-a"
    ) {
        return "FAMILY_A"
    }


    if (
        $normalized -match "operation"
    ) {
        return "OPERATION"
    }


    return "MCK_DEV"

}


# ------------------------------------------------------------------
# Discover executable development tools
# ------------------------------------------------------------------

$files =
    Get-ChildItem `
        -Path $toolsRoot `
        -Recurse `
        -File |
    Where-Object {

        $_.Extension -in @(
            ".ps1",
            ".mjs"
        )

    } |
    Where-Object {

        $_.FullName `
            -notlike "*\evidence\*" `
            -and

        $_.FullName `
            -notlike "*\.mck-memory\*"

    } |
    Sort-Object `
        FullName


# ------------------------------------------------------------------
# Generate records
# ------------------------------------------------------------------

$entries =
    foreach (
        $file in $files
    ) {

        $relativePath =
            Get-ProjectRelativePath `
                -FullPath $file.FullName


        $relativeDirectory =
            Get-ProjectRelativePath `
                -FullPath $file.DirectoryName


        $baseName =
            [System.IO.Path]::GetFileNameWithoutExtension(
                $file.Name
            )


        $id =
            "tool-" +
            (
                $relativePath `
                    -replace
                        "[^a-zA-Z0-9]+",
                        "-" `
                    -replace
                        "^-|-$",
                        ""
            ).ToLowerInvariant()


        $category =
            Get-ToolCategory `
                -RelativePath $relativePath


        if (
            $file.Extension -eq ".ps1"
        ) {

            $syntax =
                "powershell $relativePath"

        }
        else {

            $syntax =
                "node $relativePath"

        }


        $escapedId =
            $id.Replace(
                "'",
                "\'"
            )


        $escapedName =
            $baseName.Replace(
                "'",
                "\'"
            )


        $escapedPath =
            $relativePath.Replace(
                "'",
                "\'"
            )


        $escapedSyntax =
            $syntax.Replace(
                "'",
                "\'"
            )


        $escapedDirectory =
            $relativeDirectory.Replace(
                "'",
                "\'"
            )


@"
  {
    id: '$escapedId',

    name: '$escapedName',

    domain: 'DEV',

    type: 'TOOL',

    description:
      'Development capability discovered from tools/dev.',

    status: 'AVAILABLE',

    syntax: '$escapedSyntax',

    executionPath: '$escapedPath',

    registeredAt:
      'TOOLS_DEV_DISCOVERY',

    metadata: {

      category:
        '$category',

      extension:
        '$($file.Extension)',

      directory:
        '$escapedDirectory',

      discovery:
        'filesystem',

    },

  },
"@

    }


# ------------------------------------------------------------------
# TypeScript output
# ------------------------------------------------------------------

$header = @'
import type {
  MysticCapabilityRecord,
} from "./MysticCapabilityRegistryContract";


export const MysticMemoryToolRegistry:
  readonly MysticCapabilityRecord[] = [

'@


$footer = @'

];
'@


$content =
    $header +
    ($entries -join [Environment]::NewLine) +
    $footer


# ------------------------------------------------------------------
# Write generated registry
# ------------------------------------------------------------------

$outputDirectory =
    Split-Path `
        $outputPath `
        -Parent


if (
    -not (
        Test-Path `
            $outputDirectory
    )
) {

    New-Item `
        -ItemType Directory `
        -Path $outputDirectory `
        -Force |
        Out-Null

}


Set-Content `
    -Path $outputPath `
    -Value $content `
    -Encoding UTF8


# ------------------------------------------------------------------
# Report
# ------------------------------------------------------------------

Write-Host ""
Write-Host "=== MYSTIC MEMORY TOOL DISCOVERY ==="
Write-Host ""
Write-Host "Project root:"
Write-Host $projectRoot
Write-Host ""
Write-Host "Tools root:"
Write-Host $toolsRoot
Write-Host ""
Write-Host "Tools discovered: $($files.Count)"
Write-Host ""
Write-Host "Generated registry:"
Write-Host $outputPath
Write-Host ""
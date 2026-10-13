$ErrorActionPreference = "Stop"
$root = Join-Path (Get-Location) "src/core/bicanh/evidence"

if (-not (Test-Path $root)) {
    throw "Khong tim thay thu muc: $root. Hay chay tai ui/command-center."
}

$pattern = '(?m)(\bfrom\s+)(["''])(\.\.?/[^"'']+)\2'
$changedFiles = @()

Get-ChildItem $root -Recurse -File -Filter *.ts |
    Where-Object { $_.FullName -notmatch '\.d\.ts$' } |
    ForEach-Object {
        $file = $_
        $content = [System.IO.File]::ReadAllText($file.FullName)
        $updated = [regex]::Replace($content, $pattern, {
            param($m)

            $specifier = $m.Groups[3].Value

            # Bo qua import da co extension hoac query/hash.
            if ($specifier -match '\.[A-Za-z0-9]+$' -or
                $specifier.Contains('?') -or
                $specifier.Contains('#')) {
                return $m.Value
            }

            $target = Join-Path $file.DirectoryName ($specifier.Replace('/', [IO.Path]::DirectorySeparatorChar))
            $targetTs = "$target.ts"
            $targetTsx = "$target.tsx"

            if ((Test-Path $targetTs -PathType Leaf) -or
                (Test-Path $targetTsx -PathType Leaf)) {
                return $m.Groups[1].Value + $m.Groups[2].Value +
                    ($specifier + '.js') + $m.Groups[2].Value
            }

            return $m.Value
        })

        if ($updated -cne $content) {
            [System.IO.File]::WriteAllText(
                $file.FullName,
                $updated,
                [System.Text.UTF8Encoding]::new($false)
            )
            $changedFiles += $file.FullName
        }
    }

if ($changedFiles.Count -eq 0) {
    Write-Host "Khong tim thay import nao can sua."
} else {
    Write-Host "`nDa sua import trong $($changedFiles.Count) file:"
    $changedFiles | ForEach-Object { Write-Host "  $_" }
}

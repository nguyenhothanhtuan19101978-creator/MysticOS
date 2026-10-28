$Root = "T:\mysticos\mysticos\ui\command-center"

$files = @(
    "src\core\ui\screen\CommandSurfaceContract.ts",
    "src\core\ui\screen\ContextSurfaceContract.ts",
    "src\core\ui\screen\IntelligenceSurfaceContract.ts",
    "src\core\ui\screen\MainScreenCompositionContract.ts",
    "src\core\ui\screen\RealityPresenceLayerContract.ts",
    "src\core\ui\screen\SystemOverlayContract.ts"
)

foreach ($relative in $files) {
    $path = Join-Path $Root $relative
    if (-not (Test-Path $path)) {
        Write-Host "MISSING: $path" -ForegroundColor Red
        continue
    }

    $text = Get-Content $path -Raw

    $text = [regex]::Replace(
        $text,
        '(?ms)export enum (\w+)\s*\{(.*?)\}',
        {
            param($m)

            $name = $m.Groups[1].Value
            $body = $m.Groups[2].Value

            $members = [regex]::Matches(
                $body,
                '(?m)^\s*(\w+)\s*=\s*([^,\r\n]+),?\s*$'
            )

            if ($members.Count -eq 0) {
                return $m.Value
            }

            $entries = foreach ($member in $members) {
                "  $($member.Groups[1].Value): $($member.Groups[2].Value),"
            }

            $union = ($members | ForEach-Object {
                $v = $_.Groups[2].Value.Trim()
                $v
            }) -join " | "

            @"
export const $name = {
$($entries -join "`r`n")
} as const;

export type $name = typeof $name[keyof typeof $name];
"@
        }
    )

    [System.IO.File]::WriteAllText(
        $path,
        $text,
        [System.Text.UTF8Encoding]::new($false)
    )

    Write-Host "REPAIRED ENUMS: $relative" -ForegroundColor Green
}

Write-Host ""
Write-Host "FAMILY-A PASS7.3 — SCREEN ENUM ERASURE COMPLETE" -ForegroundColor Cyan

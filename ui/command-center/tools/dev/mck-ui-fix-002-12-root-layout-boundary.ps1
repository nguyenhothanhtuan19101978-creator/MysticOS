$files = @(
"src/ui/temple/TempleShell.tsx",
"src/ui/temple/MysticOSPresence.tsx",
"src/ui/temple/atmosphere/MysticOSPresenceAura.tsx"
)

foreach($file in $files){

    Write-Host "Scanning $file"

    (Get-Content $file -Raw) `
    -replace 'height:"100vh"', 'minHeight:0,`n                height:"100%"' `
    -replace 'height:\s*"100%",', 'height:"auto",' `
    -replace 'minHeight:\s*"[^"]+"', 'minHeight:0' |
    Set-Content $file

}

Write-Host "MCK-UI-FIX-002.12 applied"
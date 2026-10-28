$ErrorActionPreference = "Stop"

$files = @(
    "src/ui/mystic-space/realm-arrival/MysticRealmArrivalSurface.tsx",
    "src/ui/mystic-space/realm-arrival/MysticRealmArrivalIdentity.tsx"
)

$old = '../../../core/agent/domain/manifestation/presence/MysticOSRealmArrivalState'

$new = '../../temple/space/MysticOSRealmArrivalState'


foreach($file in $files){

    if(Test-Path $file){

        (Get-Content $file -Raw).Replace(
            $old,
            $new
        ) | Set-Content $file

        Write-Host "[FIXED] $file"

    }
    else {

        Write-Host "[MISSING] $file"

    }

}


Write-Host ""
Write-Host "MCK-UI-FIX-019 IMPORT REPAIR COMPLETE"
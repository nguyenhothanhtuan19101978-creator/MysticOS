$file = "src/ui/mystic-space/reality/SpatialInteractionProvider.tsx"


$content = Get-Content $file -Raw


$content = $content -replace `
'import\s*\{\s*ReactNode,\s*useEffect\s*\}\s*from\s*"react";', `
'import type {
    ReactNode
} from "react";

import {
    useEffect
} from "react";'


Set-Content `
    -Path $file `
    -Value $content `
    -Encoding utf8


Write-Host ""
Write-Host "FIX COMPLETE"
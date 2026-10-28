$file =
"src/ui/mystic-space/reality/SpatialInteractionProvider.tsx"


(Get-Content $file -Raw) `
-replace `
'import \{\s*\r?\n\r?\nReactNode,\s*\r?\n\r?\nuseEffect\s*\r?\n\r?\n\} from "react";',
'import type {
    ReactNode
} from "react";

import {
    useEffect
} from "react";' |
Set-Content `
-Encoding utf8 `
$file


Write-Host ""
Write-Host "MCK-SPATIAL-REALITY-001.5 FIX COMPLETE"
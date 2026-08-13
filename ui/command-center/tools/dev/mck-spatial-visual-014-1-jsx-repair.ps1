$ErrorActionPreference="Stop"

Write-Host ""
Write-Host "=== MCK-SPATIAL-VISUAL-014.1 ==="
Write-Host "Repair Living Scene JSX Structure"
Write-Host ""

$file =
"src/ui/mystic-space/living-scene/renderers/MysticLivingSceneRenderer.tsx"


Copy-Item `
$file `
"$file.mck014.backup" `
-Force


$content =
Get-Content $file -Raw


$content =
$content.Replace(

'</div>


        </section>',

'</div>


    </div>


</section>'

)


Set-Content `
$file `
$content


Write-Host ""
Write-Host "VALIDATION"


npx tsc --noEmit

npm run build


Write-Host ""
Write-Host "MCK-SPATIAL-VISUAL-014.1 COMPLETE"
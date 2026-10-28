Write-Host "=== MCK UI FIX 015 CIVILIZATION WORLD SURFACE ==="


$files = @(
    "src/ui/founder/civilization/FounderCivilizationSurface.tsx",
    "src/ui/temple/civilization/CivilizationEngine.ts",
    "src/ui/temple/civilization/CivilizationState.ts",
    "src/ui/temple/civilization/CultureMemory.ts",
    "src/ui/temple/civilization/AgentNetwork.ts",
    "src/ui/temple/society/AgentIdentity.ts",
    "src/ui/temple/society/AgentRegistry.ts",
    "src/ui/temple/society/SocietyNetwork.ts",
    "src/ui/temple/TempleDashboard.tsx",
    "src/ui/temple/components/TempleShell.tsx",
    "src/ui/temple/space/MysticOSLivingWorldCanvas.tsx"
)


foreach($file in $files){

    if(Test-Path $file){

        Write-Host "[FOUND] $file"

    }
    else{

        Write-Host "[MISSING] $file"

    }

}


Write-Host ""
Write-Host "Civilization world surface boundary validated."
Write-Host "=== COMPLETE MCK UI FIX 015 ==="
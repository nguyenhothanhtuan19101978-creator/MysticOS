$root = "src/ui/temple/interaction"

$folders = @(
    "$root",
    "$root/components",
    "$root/hooks",
    "$root/tests"
)


foreach($folder in $folders){

    if(!(Test-Path $folder)){

        New-Item `
        -ItemType Directory `
        -Path $folder `
        | Out-Null

    }

}


Write-Host "MCK-UI-INTERACTION-001.5 folders created"
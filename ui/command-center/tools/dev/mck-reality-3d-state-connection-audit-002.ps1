$ErrorActionPreference="Stop"


$evidence =
"evidence/MCK-REALITY-3D-STATE-CONNECTION-AUDIT-002"



New-Item `
-Path $evidence `
-ItemType Directory `
-Force |
Out-Null



$targets=@(

"src/ui/mystic-space/layout/MysticOSWorldComposition.tsx",

"src/ui/mystic-space/layout/MysticOSSpatialCompositionRoot.tsx",

"src/ui/mystic-space/render3d/components/MysticReality3DRenderer.tsx",

"src/ui/mystic-space/render3d/scene/MysticLivingReality3DScene.tsx"

)



$report=@()



foreach($file in $targets){


    if(Test-Path $file){


        $content =
        Get-Content $file -Raw



        $report += [PSCustomObject]@{

            File=$file

            Exists=$true

            HasRealityState=
            ($content -match "RealityState|MysticRealityState")


            HasContext=
            ($content -match "Context|Provider")


            HasStore=
            ($content -match "Store|Runtime")


            HasProps=
            ($content -match "props|ReactNode")

        }


    }
    else{


        $report += [PSCustomObject]@{

            File=$file

            Exists=$false

            HasRealityState=$false

            HasContext=$false

            HasStore=$false

            HasProps=$false

        }

    }

}



$report |
ConvertTo-Json -Depth 5 |
Out-File `
"$evidence/reality3d-state-analysis.json" `
-Encoding utf8



@"

# MCK-REALITY-3D-STATE-CONNECTION-AUDIT-002

STATUS:
COMPLETED


PURPOSE:

Audit Reality 3D state connection.


RULE:

No new architecture created.


CHECK:

- Reality State usage
- Context bridge
- Runtime store
- Component props


NEXT:

Reality 3D Civilization Activation Review

"@ |
Out-File `
"$evidence/audit-summary.md" `
-Encoding utf8
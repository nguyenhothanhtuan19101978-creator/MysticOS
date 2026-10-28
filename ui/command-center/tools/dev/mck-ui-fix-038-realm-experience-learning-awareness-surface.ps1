$ErrorActionPreference = "Stop"

$base = "src/ui/mystic-space/realm-learning"

New-Item `
    -ItemType Directory `
    -Force `
    -Path $base | Out-Null



@'
interface Props {

    realmId:
        string;


    learningState:
        string;

}



export function MysticRealmExperienceLearningAwarenessSurface({

    realmId,

    learningState

}: Props){


    return (

        <section

            data-realm-learning-awareness="true"

            data-realm-id={realmId}

        >

            <div

                data-learning-state={learningState}

            >

                Learning Awareness:

                {" "}

                {learningState}

            </div>


        </section>

    );

}
'@ | Set-Content `
"$base/MysticRealmExperienceLearningAwarenessSurface.tsx"



@'
export {

    MysticRealmExperienceLearningAwarenessSurface

}
from "./MysticRealmExperienceLearningAwarenessSurface";
'@ | Set-Content `
"$base/index.ts"



Write-Host ""
Write-Host "================================"
Write-Host "MCK-UI-FIX-038 CREATED"
Write-Host "Realm Experience Learning Awareness Surface"
Write-Host "================================"
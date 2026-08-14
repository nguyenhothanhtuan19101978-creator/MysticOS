Write-Host ""
Write-Host "======================================="
Write-Host " MCK-TEMPLE-REALITY-006.6"
Write-Host " Command Center Integration"
Write-Host "======================================="


$root="src/core/reality/operational/planning/command"


$folders=@(

"$root",

"src/ui/command-center/operational/next-day-assignment"

)


foreach($folder in $folders){

 if(!(Test-Path $folder)){

    New-Item `
    -ItemType Directory `
    -Path $folder `
    -Force | Out-Null

 }

}


Write-Host "[1/5] Command surface structure created"



@'
export interface NextDayPlanningCommand {


type:string;


payload:any;


}

'@ |
Out-File `
"$root/NextDayPlanningCommand.ts" `
-Encoding utf8



@'
export class NextDayPlanningCommandService {


execute(

command:any

){


return {


command,

status:"PROCESSED"


};


}


}

'@ |
Out-File `
"$root/NextDayPlanningCommandService.ts" `
-Encoding utf8



@'
export function NextDayAssignmentPanel(){


return {


module:

"NEXT_DAY_ASSIGNMENT_INTELLIGENCE",


status:

"READY"


};


}

'@ |
Out-File `
"src/ui/command-center/operational/next-day-assignment/NextDayAssignmentPanel.tsx" `
-Encoding utf8



@'
export function RouteAssignmentCard(){


return {


component:

"ROUTE_ASSIGNMENT_CARD"


};


}

'@ |
Out-File `
"src/ui/command-center/operational/next-day-assignment/RouteAssignmentCard.tsx" `
-Encoding utf8



Write-Host "[2/5] Command Center surface generated"



$evidence=@{

 milestone="MCK-TEMPLE-REALITY-006.6"

 layer="NEXT_DAY_ASSIGNMENT_COMMAND_CENTER"

 status="GENERATED"

 timestamp=(Get-Date).ToString("s")

}


$evidence |
ConvertTo-Json |
Out-File `
"tools/dev/mck-temple-reality-006-6-evidence.json" `
-Encoding utf8



Write-Host "[3/5] Evidence created"



Write-Host "[4/5] TypeScript validation"

npx tsc --noEmit


if($LASTEXITCODE -ne 0){

 exit 1

}



Write-Host "[5/5] COMPLETE"


Write-Host ""
Write-Host "======================================="
Write-Host " MCK-TEMPLE-REALITY-006.6 PASS"
Write-Host "======================================="
Write-Host ""
Write-Host "======================================="
Write-Host " MCK-TEMPLE-REALITY-005.8.4"
Write-Host " Operational Excel Export Surface"
Write-Host "======================================="


$root="src/core/reality/operational/export"


$folders=@(

"$root/model",

"$root/builder",

"$root/service"

)


foreach($folder in $folders){

 if(!(Test-Path $folder)){

    New-Item `
    -ItemType Directory `
    -Path $folder `
    -Force | Out-Null

 }

}


Write-Host "[1/5] Export structure created"



@'
export interface OperationalExportRecord {


reportType:string;


date:string;


department:string;


records:any[];


}

'@ |
Out-File `
"$root/model/OperationalExportRecord.ts" `
-Encoding utf8



@'
export class AssignmentExportBuilder {


build(data:any[]){


return {

reportType:"ASSIGNMENT",

rows:data

};


}


}

'@ |
Out-File `
"$root/builder/AssignmentExportBuilder.ts" `
-Encoding utf8



@'
export class AttendanceExportBuilder {


build(data:any[]){


return {

reportType:"ATTENDANCE",

rows:data

};


}


}

'@ |
Out-File `
"$root/builder/AttendanceExportBuilder.ts" `
-Encoding utf8



@'
export class ExceptionExportBuilder {


build(data:any[]){


return {

reportType:"EXCEPTION",

rows:data

};


}


}

'@ |
Out-File `
"$root/builder/ExceptionExportBuilder.ts" `
-Encoding utf8



@'
export class OperationalExportService {


export(

builder:any,

data:any[]

){


return builder.build(data);


}


}

'@ |
Out-File `
"$root/service/OperationalExportService.ts" `
-Encoding utf8



Write-Host "[2/5] Export builders generated"



$evidence=@{

 milestone="MCK-TEMPLE-REALITY-005.8.4"

 layer="OPERATIONAL_EXCEL_EXPORT"

 status="GENERATED"

 timestamp=(Get-Date).ToString("s")

}


$evidence |
ConvertTo-Json |
Out-File `
"tools/dev/mck-temple-reality-005-8-4-evidence.json" `
-Encoding utf8



Write-Host "[3/5] Evidence created"



Write-Host "[4/5] TypeScript validation"

npx tsc --noEmit


if($LASTEXITCODE -ne 0){

 Write-Host "FAILED"

 exit 1

}



Write-Host "[5/5] COMPLETE"


Write-Host ""
Write-Host "======================================="
Write-Host " MCK-TEMPLE-REALITY-005.8.4 PASS"
Write-Host "======================================="
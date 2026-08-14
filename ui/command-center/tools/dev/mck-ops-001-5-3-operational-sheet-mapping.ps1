Write-Host "=== MCK-OPS-001.5.3 ==="
Write-Host "Operational Excel Sheet Mapping Layer"


$root="src/core/domains/operations/migration/mapping"


$folders=@(
"$root/contracts",
"$root/maps",
"$root/services",
"$root/tests"
)


foreach($folder in $folders){
    New-Item `
    -ItemType Directory `
    -Force `
    $folder | Out-Null
}


Write-Host "[1/6] Mapping contracts"


@"
export type OperationalEntityType =
 | "DRIVER"
 | "VEHICLE"
 | "ROUTE"
 | "DISPATCH"
 | "ATTENDANCE";


export interface ExcelSheetMapping {

 sheetName:string;

 entity:
 OperationalEntityType;

 description:string;

}
"@ | Out-File `
"$root/contracts/ExcelSheetMapping.ts" `
-Encoding utf8



Write-Host "[2/6] Create operational mapping registry"


@"
import type {
 ExcelSheetMapping
}
from "../contracts/ExcelSheetMapping";


export const OperationalSheetMappings:
ExcelSheetMapping[] = [


{
 sheetName:"Nhân sự",

 entity:"DRIVER",

 description:
 "Driver master data"

},


{
 sheetName:"Phương tiện",

 entity:"VEHICLE",

 description:
 "Vehicle master data"

},


{
 sheetName:"DS TÀI XẾ",

 entity:"DISPATCH",

 description:
 "Driver assignment"

},


{
 sheetName:"Chấm công",

 entity:"ATTENDANCE",

 description:
 "Attendance records"

}


];
"@ | Out-File `
"$root/maps/OperationalSheetMappings.ts" `
-Encoding utf8



Write-Host "[3/6] Sheet mapping resolver"


@"
import {
 OperationalSheetMappings
}
from "../maps/OperationalSheetMappings";


export class SheetMappingResolver {


resolve(
 sheetName:string
){

return OperationalSheetMappings
.find(
 x=>x.sheetName===sheetName
);


}


}
"@ | Out-File `
"$root/services/SheetMappingResolver.ts" `
-Encoding utf8



Write-Host "[4/6] Mapping evidence"


@"
export interface SheetMappingEvidence {

sheet:string;

entity:string;

mappedAt:number;

}
"@ | Out-File `
"$root/contracts/SheetMappingEvidence.ts" `
-Encoding utf8



Write-Host "[5/6] TypeScript validation"

npx tsc --noEmit


Write-Host "[6/6] Build validation"

npm run build


Write-Host "=== MCK-OPS-001.5.3 COMPLETE ==="
Write-Host "=== MCK-OPS-002.1 ==="
Write-Host "Driver Master Database Layer"


$root="src/core/domains/operations/database/driver"


$folders=@(
"$root/entities",
"$root/registry",
"$root/history",
"$root/tests"
)


foreach($folder in $folders){

New-Item `
-ItemType Directory `
-Force `
$folder | Out-Null

}


Write-Host "[1/6] Driver Type"


@"
export type DriverType =
 | "FIXED"
 | "RELIEF"
 | "INSPECTION";
"@ | Out-File `
"$root/entities/DriverType.ts" `
-Encoding utf8



Write-Host "[2/6] Driver Status"


@"
export type DriverStatus =
 | "ACTIVE"
 | "LEAVE"
 | "TRAINING"
 | "RESIGNED";
"@ | Out-File `
"$root/entities/DriverStatus.ts" `
-Encoding utf8



Write-Host "[3/6] Driver Entity"


@"
import type {
 DriverType
}
from "./DriverType";


import type {
 DriverStatus
}
from "./DriverStatus";


export interface Driver {


id:string;

employeeCode:string;

fullName:string;


driverType:DriverType;


status:DriverStatus;


phone?:string;


licenseClass?:string;


createdAt:number;

updatedAt:number;


}
"@ | Out-File `
"$root/entities/Driver.ts" `
-Encoding utf8



Write-Host "[4/6] Driver Registry"


@"
import type {
 Driver
}
from "../entities/Driver";


export class DriverRegistry {


private drivers:Driver[]=[];


add(driver:Driver){

this.drivers.push(driver);

}


find(id:string){

return this.drivers
.find(x=>x.id===id);

}


all(){

return this.drivers;

}


}
"@ | Out-File `
"$root/registry/DriverRegistry.ts" `
-Encoding utf8



Write-Host "[5/6] TypeScript validation"

npx tsc --noEmit


Write-Host "[6/6] Build validation"

npm run build


Write-Host "=== MCK-OPS-002.1 COMPLETE ==="
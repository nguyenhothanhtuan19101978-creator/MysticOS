Write-Host "=== MCK-OPS-002.2 ==="
Write-Host "Vehicle Master Database Layer"


$root="src/core/domains/operations/database/vehicle"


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


Write-Host "[1/6] Vehicle Status"


@"
export type VehicleStatus =
 | "ACTIVE"
 | "MAINTENANCE"
 | "ACCIDENT"
 | "REPAIR"
 | "INACTIVE";
"@ | Out-File `
"$root/entities/VehicleStatus.ts" `
-Encoding utf8



Write-Host "[2/6] Vehicle Entity"


@"
import type {
 VehicleStatus
}
from "./VehicleStatus";


export interface Vehicle {


id:string;


licensePlate:string;


vehicleType:string;


brand?:string;


model?:string;


seatCount?:number;


status:VehicleStatus;


createdAt:number;


updatedAt:number;


}
"@ | Out-File `
"$root/entities/Vehicle.ts" `
-Encoding utf8



Write-Host "[3/6] Vehicle Registry"


@"
import type {
 Vehicle
}
from "../entities/Vehicle";


export class VehicleRegistry {


private vehicles:Vehicle[]=[];


add(vehicle:Vehicle){

this.vehicles.push(vehicle);

}


find(id:string){

return this.vehicles
.find(x=>x.id===id);

}


available(){

return this.vehicles
.filter(
x=>x.status==="ACTIVE"
);

}


all(){

return this.vehicles;

}


}
"@ | Out-File `
"$root/registry/VehicleRegistry.ts" `
-Encoding utf8



Write-Host "[4/6] Vehicle History"


@"
export interface VehicleStatusHistory {


vehicleId:string;


from:string;


to:string;


changedAt:number;


reason:string;


}
"@ | Out-File `
"$root/history/VehicleStatusHistory.ts" `
-Encoding utf8



Write-Host "[5/6] TypeScript validation"

npx tsc --noEmit



Write-Host "[6/6] Build validation"

npm run build


Write-Host "=== MCK-OPS-002.2 COMPLETE ==="
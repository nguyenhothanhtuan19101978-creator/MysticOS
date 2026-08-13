# ==================================================
# MCK-OPS-001.1.1
# Vietnamese Operation Experience Layer
# MysticOS Operational Intelligence Domain
# ==================================================

Write-Host ""
Write-Host "=== MCK-OPS-001.1.1 ==="
Write-Host "Vietnamese Operation Experience Layer"
Write-Host ""


$root="src/core/domains/operations"

$folders=@(
    "$root/localization/vi-VN",
    "$root/experience/tests"
)


foreach($folder in $folders){

    New-Item `
    -ItemType Directory `
    -Force `
    $folder | Out-Null

}


# ==========================================
# Contract
# ==========================================

@"
export interface OperationExperienceContract {

    key:string;

    label:string;

    description:string;

}
"@ | Out-File `
"$root/experience/OperationExperienceContract.ts" `
-Encoding utf8



# ==========================================
# Vietnamese Dictionaries
# ==========================================


@"
export const VehicleLabels = {

    vehicle:
        "Xe",

    activeVehicle:
        "Xe đang hoạt động",

    maintenance:
        "Xe bảo dưỡng",

    inactive:
        "Xe tạm dừng"

};
"@ | Out-File `
"$root/localization/vi-VN/vehicle.vi.ts" `
-Encoding utf8



@"
export const DriverLabels = {

    driver:
        "Tài xế",

    activeDriver:
        "Tài xế đang làm việc",

    resting:
        "Tài xế nghỉ",

    schedule:
        "Lịch tài"

};
"@ | Out-File `
"$root/localization/vi-VN/driver.vi.ts" `
-Encoding utf8



@"
export const AttendanceLabels = {

    attendance:
        "Chấm công",

    checkIn:
        "Giờ vào ca",

    checkOut:
        "Giờ kết thúc ca",

    absent:
        "Vắng mặt"

};
"@ | Out-File `
"$root/localization/vi-VN/attendance.vi.ts" `
-Encoding utf8



# ==========================================
# Resolver
# ==========================================


@"
import {
 VehicleLabels
} from "../localization/vi-VN/vehicle.vi";


import {
 DriverLabels
} from "../localization/vi-VN/driver.vi";


import {
 AttendanceLabels
} from "../localization/vi-VN/attendance.vi";


export class OperationLabelResolver {


resolve(
key:string
){

const dictionary={

    ...VehicleLabels,

    ...DriverLabels,

    ...AttendanceLabels

};


return dictionary[key] ?? key;


}


}
"@ | Out-File `
"$root/experience/OperationLabelResolver.ts" `
-Encoding utf8



# ==========================================
# Experience Provider
# ==========================================


@"
import {
 OperationLabelResolver
} from "./OperationLabelResolver";


export class VietnameseOperationExperience {


private resolver:
OperationLabelResolver;


constructor(){

this.resolver =
new OperationLabelResolver();

}



label(
key:string
){

return this.resolver.resolve(key);

}


}
"@ | Out-File `
"$root/experience/VietnameseOperationExperience.ts" `
-Encoding utf8



# ==========================================
# Test
# ==========================================


@"
import {
 VietnameseOperationExperience
} from "../VietnameseOperationExperience";


export function VietnameseOperationExperienceTest(){


const experience =
new VietnameseOperationExperience();



return (

experience.label(
"driver"
)
===
"Tài xế"

);


}
"@ | Out-File `
"$root/experience/tests/VietnameseOperationExperience.test.ts" `
-Encoding utf8



Write-Host "[1/5] Experience folders created"

Write-Host "[2/5] Vietnamese dictionaries created"

Write-Host "[3/5] Label resolver created"

Write-Host "[4/5] Experience provider created"


Write-Host "[5/5] TypeScript validation"


npx tsc --noEmit


if($LASTEXITCODE -ne 0){

    Write-Host ""
    Write-Host "TypeScript FAILED"
    exit 1

}



Write-Host ""
Write-Host "=== MCK-OPS-001.1.1 PASS ==="
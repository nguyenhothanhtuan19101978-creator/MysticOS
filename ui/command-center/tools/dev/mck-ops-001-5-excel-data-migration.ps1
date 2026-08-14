Write-Host "=== MCK-OPS-001.5 ==="
Write-Host "Operational Excel Data Migration Layer"


$root="src/core/domains/operations/migration"


$folders=@(
"$root/contracts",
"$root/extractors",
"$root/output",
"$root/tests"
)


foreach($folder in $folders){
    New-Item `
    -ItemType Directory `
    -Force `
    $folder | Out-Null
}


Write-Host "[1/6] Migration contracts"


@"
export interface MigrationSource {

    fileName:string;

    importedAt:number;

}


export interface MigrationResult {

    entity:string;

    records:number;

    success:boolean;

}
"@ | Out-File `
"$root/contracts/MigrationContract.ts" `
-Encoding utf8



Write-Host "[2/6] Driver migration contract"


@"
export interface DriverMigrationRecord {

    employeeId:string;

    name:string;

    phone?:string;

    license?:string;

    status?:string;

}
"@ | Out-File `
"$root/contracts/DriverMigrationRecord.ts" `
-Encoding utf8



Write-Host "[3/6] Vehicle migration contract"


@"
export interface VehicleMigrationRecord {

    vehicleNumber:string;

    model?:string;

    seats?:number;

    inspectionDate?:string;

}
"@ | Out-File `
"$root/contracts/VehicleMigrationRecord.ts" `
-Encoding utf8



Write-Host "[4/6] Route migration contract"


@"
export interface RouteMigrationRecord {

    routeCode:string;

    routeName:string;

}
"@ | Out-File `
"$root/contracts/RouteMigrationRecord.ts" `
-Encoding utf8



Write-Host "[5/6] TypeScript validation"

npx tsc --noEmit



Write-Host "[6/6] Build validation"

npm run build


Write-Host "=== MCK-OPS-001.5 COMPLETE ==="
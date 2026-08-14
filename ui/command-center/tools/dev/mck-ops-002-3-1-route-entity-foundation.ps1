Write-Host "=== MCK-OPS-002.3.1 ==="
Write-Host "Route Entity Foundation"


$root="src/core/domains/operations/database/route"


$folders=@(
"$root/entities",
"$root/registry",
"$root/tests"
)


foreach($folder in $folders){

New-Item `
-ItemType Directory `
-Force `
$folder | Out-Null

}


Write-Host "[1/5] Route Status"


@"
export type RouteStatus =
 | "ACTIVE"
 | "INACTIVE"
 | "SUSPENDED";
"@ | Out-File `
"$root/entities/RouteStatus.ts" `
-Encoding utf8



Write-Host "[2/5] Route Type"


@"
export type RouteType =
 | "FIXED"
 | "SEASONAL"
 | "SPECIAL";
"@ | Out-File `
"$root/entities/RouteType.ts" `
-Encoding utf8



Write-Host "[3/5] Route Entity"


@"
import type {
 RouteStatus
}
from "./RouteStatus";


import type {
 RouteType
}
from "./RouteType";


export interface Route {


id:string;


code:string;


name:string;


origin:string;


destination:string;


routeType:RouteType;


status:RouteStatus;


createdAt:number;


updatedAt:number;


}
"@ | Out-File `
"$root/entities/Route.ts" `
-Encoding utf8



Write-Host "[4/5] Route Registry"


@"
import type {
 Route
}
from "../entities/Route";


export class RouteRegistry {


private routes:Route[]=[];


add(route:Route){

this.routes.push(route);

}


find(id:string){

return this.routes
.find(
x=>x.id===id
);

}


activeRoutes(){

return this.routes
.filter(
x=>x.status==="ACTIVE"
);

}


all(){

return this.routes;

}


}
"@ | Out-File `
"$root/registry/RouteRegistry.ts" `
-Encoding utf8



Write-Host "[5/5] Validation"


npx tsc --noEmit

npm run build


Write-Host "=== MCK-OPS-002.3.1 COMPLETE ==="
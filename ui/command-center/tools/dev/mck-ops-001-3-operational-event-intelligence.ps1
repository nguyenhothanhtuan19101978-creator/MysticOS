# ============================================================
# MCK-OPS-001.3
# Operational Event Intelligence Layer
#
# MysticOS Operations Domain
# Constitution-first automation
# ============================================================

Write-Host "=== MCK-OPS-001.3 ==="
Write-Host "Operational Event Intelligence Layer"

$root = "src/core/domains/operations"

$paths = @(
    "$root/events",
    "$root/events/tests",
    "$root/companion"
)

foreach ($path in $paths) {
    if (!(Test-Path $path)) {
        New-Item -ItemType Directory -Path $path -Force | Out-Null
    }
}

# ------------------------------------------------------------
# Operation Event Contract
# ------------------------------------------------------------

@"
export interface OperationEvent {

    id:string;

    type:string;

    entityId:string;

    description:string;

    severity:
        | "LOW"
        | "MEDIUM"
        | "HIGH";

    timestamp:number;

    source:string;

}
"@ | Out-File `
"$root/events/OperationEventContract.ts" `
-Encoding utf8


# ------------------------------------------------------------
# Event Types
# ------------------------------------------------------------

@"
export type OperationEventType =
    | "TRIP_STARTED"
    | "TRIP_DELAYED"
    | "DRIVER_CHANGED"
    | "VEHICLE_CHANGED"
    | "VEHICLE_ISSUE"
    | "MAINTENANCE_REQUIRED"
    | "SHIFT_HANDOVER"
    | "OPERATION_NOTE";
"@ | Out-File `
"$root/events/OperationEventType.ts" `
-Encoding utf8


# ------------------------------------------------------------
# Event State
# ------------------------------------------------------------

@"
import {
    OperationEvent
} from "./OperationEventContract";


export interface OperationEventState {

    events:OperationEvent[];

}
"@ | Out-File `
"$root/events/OperationEventState.ts" `
-Encoding utf8


# ------------------------------------------------------------
# Event Intelligence Adapter
# ------------------------------------------------------------

@"
import {
    OperationEvent
} from "./OperationEventContract";


export class OperationEventIntelligenceAdapter {


    analyze(
        event:OperationEvent
    ){

        return {

            eventId:event.id,

            attention:
                event.severity === "HIGH",

            recommendation:
                this.resolve(event)

        };

    }


    private resolve(
        event:OperationEvent
    ){

        if(
            event.type === "TRIP_DELAYED"
        ){
            return "Kiểm tra nguyên nhân trễ chuyến";
        }


        if(
            event.type === "VEHICLE_ISSUE"
        ){
            return "Kiểm tra tình trạng phương tiện";
        }


        return "Theo dõi vận hành";

    }

}
"@ | Out-File `
"$root/events/OperationEventIntelligenceAdapter.ts" `
-Encoding utf8


# ------------------------------------------------------------
# Operational Companion Context
# ------------------------------------------------------------

@"
export interface OperationalCompanionContext {


    operator:string;


    activeEvents:number;


    lastUpdated:number;


}
"@ | Out-File `
"$root/companion/OperationalCompanionContext.ts" `
-Encoding utf8


# ------------------------------------------------------------
# Test
# ------------------------------------------------------------

@"
import {
    OperationEventIntelligenceAdapter
} from "../OperationEventIntelligenceAdapter";


describe(
    "Operational Event Intelligence",
    ()=>{


        it(
            "detect delayed trip",
            ()=>{


                const adapter =
                    new OperationEventIntelligenceAdapter();


                const result =
                    adapter.analyze({

                        id:"EV001",

                        type:"TRIP_DELAYED",

                        entityId:"TRIP001",

                        description:"Delayed",

                        severity:"HIGH",

                        timestamp:Date.now(),

                        source:"operator"

                    });


                expect(
                    result.attention
                ).toBe(true);


            }
        );


    }
);
"@ | Out-File `
"$root/events/tests/OperationalEventIntelligence.test.ts" `
-Encoding utf8



Write-Host "[1/5] Event contracts created"

Write-Host "[2/5] Event intelligence adapter created"

Write-Host "[3/5] Operational companion context created"


Write-Host "[4/5] TypeScript validation"

npx tsc --noEmit


Write-Host "[5/5] Build validation"

npm run build


Write-Host ""
Write-Host "=== MCK-OPS-001.3 COMPLETE ==="
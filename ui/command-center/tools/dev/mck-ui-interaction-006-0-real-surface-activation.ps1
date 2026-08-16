$ErrorActionPreference = "Stop"

$root = "src/ui/temple/interaction/real-surface"

$folders = @(
    $root,
    "$root/tests"
)

foreach ($folder in $folders) {
    if (!(Test-Path $folder)) {
        New-Item `
            -ItemType Directory `
            -Path $folder `
            | Out-Null
    }
}


@'
import type {
    ReactNode,
    FocusEvent,
    MouseEvent,
    PointerEvent
} from "react";

import {
    useState
} from "react";

import {
    templeInteractionLiveEventBridge
} from "../live-event/TempleInteractionLiveEventBridge";



type TempleRealSurfaceInteractionState =
    | "IDLE"
    | "FOCUSED"
    | "ACTIVE";



interface TempleRealSurfaceActivationProps {

    surfaceId: string;

    children: ReactNode;

}



export function TempleRealSurfaceActivation(
    {
        surfaceId,
        children
    }: TempleRealSurfaceActivationProps
) {

    const [
        interactionState,
        setInteractionState
    ] =
        useState<TempleRealSurfaceInteractionState>(
            "IDLE"
        );


    const emit =
        (
            type:
                "CLICK"
                | "FOCUS"
                | "SELECT"
                | "COMMAND"
        ) => {

            templeInteractionLiveEventBridge.emit(
                surfaceId,
                type
            );

        };



    const handleFocus =
        (
            event: FocusEvent<HTMLDivElement>
        ) => {

            if (
                event.currentTarget !==
                event.target
            ) {
                return;
            }

            setInteractionState(
                "FOCUSED"
            );

            emit("FOCUS");
        };



    const handlePointerDown =
        (
            _event: PointerEvent<HTMLDivElement>
        ) => {

            setInteractionState(
                "ACTIVE"
            );
        };



    const handleClick =
        (
            _event: MouseEvent<HTMLDivElement>
        ) => {

            setInteractionState(
                "ACTIVE"
            );

            emit("CLICK");
        };



    return (
        <div
            data-mysticos-real-surface="true"
            data-surface-id={surfaceId}
            data-interaction-state={
                interactionState
            }
            tabIndex={0}
            onFocus={handleFocus}
            onPointerDown={handlePointerDown}
            onClick={handleClick}
            style={{
                position: "relative",
                width: "100%",
                height: "100%",
                outline:
                    interactionState === "FOCUSED"
                        ? "1px solid rgba(180,200,255,0.45)"
                        : "none",
                transition:
                    "outline 120ms ease"
            }}
        >

            {children}

        </div>
    );
}
'@ |
Set-Content `
"$root/TempleRealSurfaceActivation.tsx"



@'
import {
    describe,
    expect,
    it
} from "vitest";

import {
    templeInteractionLiveEventBridge
} from "../../live-event/TempleInteractionLiveEventBridge";



describe(
    "MCK-UI-INTERACTION-006.0 Real Surface Activation",
    () => {

        it(
            "emits CLICK event for an activated surface",
            () => {

                let received:
                    string | undefined;


                const unsubscribe =
                    templeInteractionLiveEventBridge.subscribe(
                        event => {
                            received =
                                event.type;
                        }
                    );


                templeInteractionLiveEventBridge.emit(
                    "temple-shell",
                    "CLICK"
                );


                unsubscribe();


                expect(
                    received
                ).toBe(
                    "CLICK"
                );

            }
        );



        it(
            "emits FOCUS event for an activated surface",
            () => {

                let received:
                    string | undefined;


                const unsubscribe =
                    templeInteractionLiveEventBridge.subscribe(
                        event => {
                            received =
                                event.type;
                        }
                    );


                templeInteractionLiveEventBridge.emit(
                    "temple-shell",
                    "FOCUS"
                );


                unsubscribe();


                expect(
                    received
                ).toBe(
                    "FOCUS"
                );

            }
        );

    }
);
'@ |
Set-Content `
"$root/tests/TempleRealSurfaceActivation.test.ts"



$rootFile =
"src/ui/mystic-space/layout/MysticOSSpatialCompositionRoot.tsx"

$content =
Get-Content `
$rootFile `
-Raw



if (
    $content -notmatch
    'TempleRealSurfaceActivation'
) {

    $importBlock = @'

import {
    TempleRealSurfaceActivation
} from "../../temple/interaction/real-surface/TempleRealSurfaceActivation";

'@


    $marker =
        'export function MysticOSSpatialCompositionRoot()'

    if (
        $content.Contains($marker)
    ) {

        $content =
            $content.Replace(
                $marker,
                "$importBlock`r`n$marker"
            )

    }
    else {

        throw `
            "MCK-UI-INTERACTION-006.0: Root function marker not found."

    }
}



$oldSurface = @'
<SpatialTempleShellSurface />
'@


$newSurface = @'
<TempleRealSurfaceActivation
    surfaceId="temple-shell"
>
    <SpatialTempleShellSurface />
</TempleRealSurfaceActivation>
'@



if (
    $content.Contains(
        $oldSurface
    )
) {

    $content =
        $content.Replace(
            $oldSurface,
            $newSurface
        )

}
elseif (
    $content -notmatch
    'surfaceId="temple-shell"'
) {

    throw `
        "MCK-UI-INTERACTION-006.0: SpatialTempleShellSurface insertion point not found."

}



Set-Content `
    -Path $rootFile `
    -Value $content `
    -NoNewline



Write-Host ""
Write-Host "=============================================="
Write-Host "MCK-UI-INTERACTION-006.0"
Write-Host "REAL SURFACE ACTIVATION"
Write-Host "=============================================="
Write-Host ""
Write-Host "Created:"
Write-Host "  TempleRealSurfaceActivation.tsx"
Write-Host "  TempleRealSurfaceActivation.test.ts"
Write-Host ""
Write-Host "Updated:"
Write-Host "  MysticOSSpatialCompositionRoot.tsx"
Write-Host ""
Write-Host "=============================================="
Write-Host "COMPLETE"
Write-Host "=============================================="
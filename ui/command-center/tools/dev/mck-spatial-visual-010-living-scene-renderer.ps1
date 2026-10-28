$ErrorActionPreference = "Stop"

Write-Host ""
Write-Host "=== MCK-SPATIAL-VISUAL-010 ==="
Write-Host "Mystic Temple Living Scene Renderer"
Write-Host ""

$dirs = @(
    "src/ui/mystic-space/living-scene",
    "src/ui/mystic-space/living-scene/contracts",
    "src/ui/mystic-space/living-scene/runtime",
    "src/ui/mystic-space/living-scene/components",
    "src/ui/mystic-space/living-scene/renderers",
    "src/ui/mystic-space/living-scene/tests",
    "tools/dev/evidence"
)

foreach ($dir in $dirs) {
    New-Item -ItemType Directory -Force $dir | Out-Null
}

Write-Host "[1/8] Living Scene Contract"

@'
export interface MysticLivingSceneState {
    sceneId: string;
    active: boolean;
    motionLevel: number;
    atmosphereLevel: number;
    presenceLevel: number;
    timestamp: number;
}
'@ | Set-Content `
    "src/ui/mystic-space/living-scene/contracts/MysticLivingSceneState.ts"

Write-Host "[2/8] Motion Contract"

@'
export interface MysticSceneMotionState {
    enabled: boolean;
    intensity: number;
    phase: number;
    timestamp: number;
}
'@ | Set-Content `
    "src/ui/mystic-space/living-scene/contracts/MysticSceneMotionState.ts"

Write-Host "[3/8] Living Scene Runtime"

@'
export class MysticLivingSceneRuntime {

    create() {

        const motionLevel = 0.65;
        const atmosphereLevel = 0.8;
        const presenceLevel = 0.85;

        return {
            sceneId: "mystic-temple-living-scene",
            active: true,
            motionLevel,
            atmosphereLevel,
            presenceLevel,
            timestamp: Date.now()
        };

    }

}
'@ | Set-Content `
    "src/ui/mystic-space/living-scene/runtime/MysticLivingSceneRuntime.ts"

Write-Host "[4/8] Motion Runtime"

@'
export class MysticSceneMotionRuntime {

    create(intensity: number) {

        return {
            enabled: intensity > 0,
            intensity,
            phase: Date.now() % 100000,
            timestamp: Date.now()
        };

    }

}
'@ | Set-Content `
    "src/ui/mystic-space/living-scene/runtime/MysticSceneMotionRuntime.ts"

Write-Host "[5/8] Living Scene Renderer"

@'
import {
    MysticLivingSceneRuntime
} from "../runtime/MysticLivingSceneRuntime";

import {
    MysticSceneMotionRuntime
} from "../runtime/MysticSceneMotionRuntime";

export function MysticLivingSceneRenderer() {

    const sceneRuntime =
        new MysticLivingSceneRuntime();

    const motionRuntime =
        new MysticSceneMotionRuntime();

    const scene =
        sceneRuntime.create();

    const motion =
        motionRuntime.create(
            scene.motionLevel
        );

    return (
        <section
            data-mystic-living-scene="true"
            data-scene-id={scene.sceneId}
            data-scene-active={scene.active}
            data-motion-enabled={motion.enabled}
            style={{
                ["--mystic-motion-intensity" as string]:
                    String(motion.intensity)
            }}
        >

            <div
                data-temple-core="true"
            >
                <div
                    data-temple-emblem="true"
                >
                    🏛
                </div>

                <div>
                    Mystic Temple
                </div>
            </div>

            <div
                data-presence-visual="true"
            >
                Reality Presence
            </div>

            <div
                data-environment-visual="true"
            >
                Living Environment
            </div>

            <div
                data-motion-state="true"
            >
                Motion: {motion.intensity}
            </div>

        </section>
    );

}
'@ | Set-Content `
    "src/ui/mystic-space/living-scene/renderers/MysticLivingSceneRenderer.tsx"

Write-Host "[6/8] Visual Runtime Component"

@'
import {
    MysticLivingSceneRenderer
} from "../renderers/MysticLivingSceneRenderer";

export function MysticTempleLivingScene() {

    return (
        <div
            data-mystic-temple-living-runtime="true"
        >
            <MysticLivingSceneRenderer />
        </div>
    );

}
'@ | Set-Content `
    "src/ui/mystic-space/living-scene/components/MysticTempleLivingScene.tsx"

Write-Host "[7/8] Export"

@'
export {
    MysticTempleLivingScene
} from "./components/MysticTempleLivingScene";

export {
    MysticLivingSceneRenderer
} from "./renderers/MysticLivingSceneRenderer";

export {
    MysticLivingSceneRuntime
} from "./runtime/MysticLivingSceneRuntime";

export {
    MysticSceneMotionRuntime
} from "./runtime/MysticSceneMotionRuntime";
'@ | Set-Content `
    "src/ui/mystic-space/living-scene/index.ts"

Write-Host "[8/8] Evidence"

@"
{
    "mck": "MCK-SPATIAL-VISUAL-010",
    "name": "Mystic Temple Living Scene Renderer",
    "status": "implemented",
    "layer": "living-scene-runtime"
}
"@ | Set-Content `
    "tools/dev/evidence/mck-spatial-visual-010.json"

Write-Host ""
Write-Host "=== VALIDATION ==="

npx tsc --noEmit

npm run build

npx tsx tools/architecture/run.ts

Write-Host ""
Write-Host "MCK-SPATIAL-VISUAL-010 COMPLETE"
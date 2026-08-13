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

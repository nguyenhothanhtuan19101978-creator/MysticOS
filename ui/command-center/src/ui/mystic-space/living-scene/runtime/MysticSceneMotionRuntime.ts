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

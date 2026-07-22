import type { Detector } from "./Detector";

class DetectorRegistry {

    private detectors =
        new Map<string, Detector>();

    register(detector: Detector) {

        this.detectors.set(
            detector.id,
            detector
        );

    }

    list() {

        return [
            ...this.detectors.values()
        ];

    }

}

export const detectorRegistry =
    new DetectorRegistry();
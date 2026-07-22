import { captureProviderRegistry }
    from "./capture/CaptureProviderRegistry";

import { visionRegistry }
    from "./VisionRegistry";

export class VisionRuntime {

    async tick() {

        const provider =
            captureProviderRegistry.default();

        if (!provider) return;

        const frame =
            await provider.capture();

        visionRegistry.update({

            provider: provider.id,

            timestamp: frame.timestamp,

            width: frame.width,

            height: frame.height,

            image: frame.image,

        });

    }

}

export const visionRuntime =
    new VisionRuntime();
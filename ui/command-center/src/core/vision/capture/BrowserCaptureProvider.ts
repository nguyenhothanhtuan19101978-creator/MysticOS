import type { CaptureFrame } from "./CaptureTypes";
import type { CaptureProvider } from "./CaptureProvider";

export class BrowserCaptureProvider
    implements CaptureProvider {

    readonly id = "browser";

    async capture(): Promise<CaptureFrame> {

        return {

            source: "desktop",

            width: 0,

            height: 0,

            timestamp: Date.now(),

        };

    }

}

export const browserCaptureProvider =
    new BrowserCaptureProvider();
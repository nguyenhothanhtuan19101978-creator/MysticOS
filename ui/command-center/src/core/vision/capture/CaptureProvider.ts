import type { CaptureFrame } from "./CaptureTypes";
import type { VisionProviderId } from "../VisionTypes";

export interface CaptureProvider {

    readonly id: VisionProviderId;

    capture(): Promise<CaptureFrame>;

}
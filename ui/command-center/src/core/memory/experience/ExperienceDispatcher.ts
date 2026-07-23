import type { RealityEvent } from "../../world/timeline/RealityEvent";
import { ExperienceRecorder } from "./ExperienceRecorder";

export class ExperienceDispatcher {
  private recorder: ExperienceRecorder;

  constructor(recorder: ExperienceRecorder) {
    this.recorder = recorder;
  }

  dispatch(event: RealityEvent): void {
    this.recorder.record(event);
  }
}
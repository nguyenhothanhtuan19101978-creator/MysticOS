import type {
  MysticOSRealityRenderObservationContract
} from "./MysticOSRealityRenderObservationContract";

type RendererFeedbackDecision = {
  action: string;
};

export class MysticOSRendererFeedbackProjection {
  project(
    observation: MysticOSRealityRenderObservationContract,
    decision: RendererFeedbackDecision
  ) {
    return {
      observation,
      decision,
      state: "feedback-loop-active"
    };
  }
}

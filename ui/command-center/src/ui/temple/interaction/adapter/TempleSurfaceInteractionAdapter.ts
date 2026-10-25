import { templeCommandExperienceLayer } from "../experience/TempleCommandExperienceLayer";

import { templeInteractionVisualFeedbackBinding } from "../visual/TempleInteractionVisualFeedbackBinding";

class TempleSurfaceInteractionAdapter {
  hover(surfaceId: string) {
    const experience = templeCommandExperienceLayer.dispatch(
      surfaceId,

      "FOCUS",
    );

    return templeInteractionVisualFeedbackBinding.bind(
      surfaceId,

      experience.event,
    );
  }

  click(surfaceId: string) {
    templeCommandExperienceLayer.dispatch(surfaceId, "CLICK");

    return templeInteractionVisualFeedbackBinding.bind(
      surfaceId,

      "ACTIVE",
    );
  }

  leave(surfaceId: string) {
    return templeInteractionVisualFeedbackBinding.bind(
      surfaceId,

      "LEAVE",
    );
  }
}

export const templeSurfaceInteractionAdapter =
  new TempleSurfaceInteractionAdapter();

import type { TempleExperienceOptimization } from "./TempleExperienceOptimizationContract";

class TempleInteractionExperienceOptimization {
  evaluate(
    surfaceId: string,

    interactionCount: number,

    stable: boolean,
  ): TempleExperienceOptimization {
    let score = 0;

    score += Math.min(
      interactionCount * 10,

      50,
    );

    if (stable) {
      score += 50;
    }

    let quality: TempleExperienceOptimization["quality"];

    if (score >= 90) {
      quality = "OPTIMAL";
    } else if (score >= 70) {
      quality = "GOOD";
    } else if (score >= 40) {
      quality = "NORMAL";
    } else {
      quality = "LOW";
    }

    return {
      surfaceId,

      quality,

      score,

      recommendation:
        quality === "OPTIMAL"
          ? "Maintain current experience"
          : "Improve interaction continuity",
    };
  }
}

export const templeInteractionExperienceOptimization =
  new TempleInteractionExperienceOptimization();

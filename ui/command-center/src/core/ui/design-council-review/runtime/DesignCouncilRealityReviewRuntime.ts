import { UIArchitectReviewer } from "../members/UIArchitectReviewer";
import { RealityArchitectReviewer } from "../members/RealityArchitectReviewer";
import { MysticEyesReviewer } from "../members/MysticEyesReviewer";

export class DesignCouncilRealityReviewRuntime {
  ui = new UIArchitectReviewer();
  reality = new RealityArchitectReviewer();
  eyes = new MysticEyesReviewer();

  review(report: unknown) {
    return {
      reviews: [
        this.ui.review(report),
        this.reality.review(report),
        this.eyes.review(report),
      ],
      status: "READY_FOR_IMPROVEMENT",
    };
  }
}
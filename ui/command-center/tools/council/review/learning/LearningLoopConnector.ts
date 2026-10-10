import { SelfReviewEngine, type SelfReviewSession } from "./SelfReviewEngine";
import { LessonExtractor } from "./LessonExtractor";
import { GovernanceMemoryConnector } from "../../memory/GovernanceMemoryConnector";

export class LearningLoopConnector {
  process(session: SelfReviewSession) {
    const review = new SelfReviewEngine().evaluate(session);
    const lesson = new LessonExtractor().extract(review);

    new GovernanceMemoryConnector().store(lesson);

    return {
      review,
      lesson,
      status: "LEARNING_RECORDED" as const,
    };
  }
}

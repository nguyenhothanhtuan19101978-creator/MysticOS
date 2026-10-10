import type { SelfReviewResult } from "./SelfReviewEngine";

export interface ExtractedLesson {
  memoryType: "COUNCIL_OPERATION_LESSON";
  lessons: string[];
  improvementTargets: string[];
  source: "SELF_REVIEW";
}

export class LessonExtractor {
  extract(
    review: Pick<SelfReviewResult, "lessons" | "weaknesses">,
  ): ExtractedLesson {
    return {
      memoryType: "COUNCIL_OPERATION_LESSON",
      lessons: review.lessons,
      improvementTargets: review.weaknesses,
      source: "SELF_REVIEW",
    };
  }
}

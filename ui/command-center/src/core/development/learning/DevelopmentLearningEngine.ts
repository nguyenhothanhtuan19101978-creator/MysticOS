/**
 * MCK-AUTO-018.2
 *
 * Development Learning Engine v0.1
 *
 * Extracts reusable development patterns
 * from Development Memory records.
 *
 * Responsibility:
 *
 * - Analyze memory history
 * - Detect recurring categories
 * - Create learning patterns
 *
 * Non-responsibility:
 *
 * - No execution
 * - No governance authority
 * - No memory mutation
 */

import type {
  DevelopmentLearningPattern,
} from "./DevelopmentLearningPatternContract";

import {
  DevelopmentMemoryRepository,
} from "../memory/DevelopmentMemoryRepository";


export class DevelopmentLearningEngine {

  private readonly repository:
    DevelopmentMemoryRepository;


  constructor(
    repository: DevelopmentMemoryRepository,
  ) {
    this.repository = repository;
  }


  learn(): DevelopmentLearningPattern[] {

    const memories =
      this.repository.getAll();


    const categoryCount =
      new Map<string, number>();


    for (const memory of memories) {

      const current =
        categoryCount.get(memory.category) ?? 0;


      categoryCount.set(
        memory.category,
        current + 1,
      );
    }


    return Array.from(
      categoryCount.entries(),
    ).map(
      ([category, occurrences]) => ({

        id:
          `learning-${category}`,

        type:
          this.mapCategory(category),

        trigger:
          `Repeated ${category} activities`,

        pattern:
          `Development activity repeatedly occurs in ${category}`,

        occurrences,

        confidence:
          occurrences > 2
            ? "observed"
            : "discovered",

      }),
    );
  }


  private mapCategory(
    category: string,
  ):
    DevelopmentLearningPattern["type"] {

    switch (category) {

      case "architecture":
        return "architecture";


      case "integration":
        return "integration";


      case "runtime":
        return "runtime";


      case "bug_fix":
        return "risk";


      default:
        return "workflow";
    }
  }
}
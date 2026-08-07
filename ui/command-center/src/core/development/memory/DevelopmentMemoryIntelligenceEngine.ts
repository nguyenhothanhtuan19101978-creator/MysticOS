/**
 * MCK-AUTO-017.3
 *
 * Development Memory Intelligence Engine v0.1
 *
 * Responsibility:
 *
 * - Analyze development memories
 * - Detect recurring patterns
 * - Extract reusable lessons
 * - Provide development insights
 *
 * Non-responsibility:
 *
 * - No memory mutation
 * - No governance decisions
 * - No autonomous execution
 */

import type {
  DevelopmentMemoryRecord,
} from "./DevelopmentMemoryContract";

import {
  DevelopmentMemoryRepository,
} from "./DevelopmentMemoryRepository";


export interface DevelopmentMemoryPattern {

  key: string;

  occurrences: number;

  summary: string;
}


export interface DevelopmentMemoryInsight {

  totalMemories: number;

  patterns:
    DevelopmentMemoryPattern[];

  lessons:
    string[];
}


export class DevelopmentMemoryIntelligenceEngine {

  private readonly repository:
    DevelopmentMemoryRepository;


  constructor(
    repository: DevelopmentMemoryRepository,
  ) {
    this.repository = repository;
  }


  analyze(): DevelopmentMemoryInsight {

    const memories =
      this.repository.getAll();


    return {

      totalMemories:
        memories.length,

      patterns:
        this.detectPatterns(
          memories,
        ),

      lessons:
        this.extractLessons(
          memories,
        ),
    };
  }


  private detectPatterns(
    memories: DevelopmentMemoryRecord[],
  ):
    DevelopmentMemoryPattern[] {

    const categoryMap =
      new Map<string, number>();


    for (const memory of memories) {

      const count =
        categoryMap.get(
          memory.category,
        ) ?? 0;


      categoryMap.set(
        memory.category,
        count + 1,
      );
    }


    return Array.from(
      categoryMap.entries(),
    ).map(
      ([key, occurrences]) => ({

        key,

        occurrences,

        summary:
          `Repeated development activity in ${key}`,

      }),
    );
  }


  private extractLessons(
    memories: DevelopmentMemoryRecord[],
  ):
    string[] {

    return memories
      .filter(
        (memory) =>
          memory.lesson !== undefined,
      )
      .map(
        (memory) =>
          memory.lesson!.statement,
      );
  }
}
/**
 * MCK-AUTO-017.5
 *
 * Development Memory Command Handler v0.1
 */

import type {
  DevelopmentMemoryCommand,
  DevelopmentMemoryCommandResult,
} from "./DevelopmentMemoryCommandContract";

import {
  DevelopmentMemoryIntelligenceEngine,
} from "./DevelopmentMemoryIntelligenceEngine";


export class DevelopmentMemoryCommandHandler {

  private readonly intelligence:
    DevelopmentMemoryIntelligenceEngine;


  constructor(
    intelligence: DevelopmentMemoryIntelligenceEngine,
  ) {
    this.intelligence = intelligence;
  }


  execute(
    command: DevelopmentMemoryCommand,
  ): DevelopmentMemoryCommandResult {

    const insight =
      this.intelligence.analyze();


    switch (command.type) {

      case "status":

        return {
          success: true,

          command:
            command.type,

          payload: {
            totalMemories:
              insight.totalMemories,
          },
        };


      case "patterns":

        return {
          success: true,

          command:
            command.type,

          payload:
            insight.patterns,
        };


      case "lessons":

        return {
          success: true,

          command:
            command.type,

          payload:
            insight.lessons,
        };


      case "evidence":

        return {
          success: true,

          command:
            command.type,

          payload:
            "Evidence references available through memory records",
        };
    }
  }
}
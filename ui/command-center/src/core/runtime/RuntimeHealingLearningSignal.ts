/**
 * MysticOS Runtime Healing Learning Signal v1.1
 *
 * Responsibilities:
 * - Convert governance feedback into learning signals.
 * - Provide intelligence observation data.
 * - Perform no runtime mutation.
 * - Execute no healing actions.
 */

import {
  runtimeHealingGovernanceFeedback
} from "./RuntimeHealingGovernanceFeedback";

import type {
  RuntimeHealingGovernanceInsight
} from "./RuntimeHealingGovernanceFeedback";

export interface RuntimeHealingLearningSignal {
  totalEvents: number;
  successRate: number;
  stabilityLevel: "STABLE" | "WARNING" | "UNSTABLE";
  recommendation: string;
}

export interface RuntimeHealingGovernanceFeedbackReader {
  analyze(): RuntimeHealingGovernanceInsight;
}

export class RuntimeHealingLearningSignalService {
  private readonly feedbackReader: RuntimeHealingGovernanceFeedbackReader;

  constructor(
    feedbackReader: RuntimeHealingGovernanceFeedbackReader =
      runtimeHealingGovernanceFeedback
  ) {
    this.feedbackReader = feedbackReader;
  }

  generate(): RuntimeHealingLearningSignal {
    const feedback = this.feedbackReader.analyze();

    let stabilityLevel: RuntimeHealingLearningSignal["stabilityLevel"] =
      "STABLE";

    let recommendation = "Runtime healing behavior is stable.";

    if (
      feedback.totalDecisions > 0 &&
      feedback.successRate < 0.5
    ) {
      stabilityLevel = "UNSTABLE";
      recommendation =
        "Healing reliability requires investigation.";
    } else if (feedback.successRate < 0.8) {
      stabilityLevel = "WARNING";
      recommendation =
        "Healing performance should be monitored.";
    }

    return {
      totalEvents: feedback.totalDecisions,
      successRate: feedback.successRate,
      stabilityLevel,
      recommendation
    };
  }
}

export const runtimeHealingLearningSignal =
  new RuntimeHealingLearningSignalService();

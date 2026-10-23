/**
 * MCK-AUTO-022.5
 *
 * Development Feedback Surface Contract v0.1
 *
 * Read-only intelligence surface contract.
 */

export interface DevelopmentFeedbackSurfaceState {

  status: string;

  feedbackCount: number;

  learningSignal: string;

  memoryCandidateCount: number;

  confidence: string;

  updatedAt: string;
}
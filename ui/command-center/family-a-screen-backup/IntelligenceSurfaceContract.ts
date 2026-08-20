/**
 * MCK-UI-SCREEN-001.5
 *
 * Intelligence Surface Contract
 *
 * Defines the UI boundary for representing intelligence.
 *
 * Intelligence Surface MAY:
 *   - consume Context
 *   - consume Command state
 *   - represent insights
 *   - represent recommendations
 *   - represent confidence
 *   - represent evidence
 *   - represent reasoning state
 *   - request attention
 *
 * Intelligence Surface MUST NOT:
 *   - execute domain logic
 *   - own an intelligence engine
 *   - mutate domain state directly
 *   - own Reality rendering
 *   - own Presence rendering
 *   - execute Commands
 */

export const INTELLIGENCE_SURFACE_CONTRACT_SCHEMA_VERSION =
  "1.0" as const;

export const INTELLIGENCE_SURFACE_CONTRACT_ID =
  "MCK-UI-SCREEN-001.5" as const;

export enum IntelligenceSurfaceLayer {
  INTELLIGENCE = "INTELLIGENCE",
}

export enum IntelligenceInsightType {
  OBSERVATION = "OBSERVATION",
  ANALYSIS = "ANALYSIS",
  WARNING = "WARNING",
  OPPORTUNITY = "OPPORTUNITY",
  ANOMALY = "ANOMALY",
  PREDICTION = "PREDICTION",
}

export enum IntelligenceRecommendationType {
  NONE = "NONE",
  SUGGESTION = "SUGGESTION",
  ACTION = "ACTION",
  ALTERNATIVE = "ALTERNATIVE",
  PREVENTION = "PREVENTION",
}

export enum IntelligenceReasoningState {
  IDLE = "IDLE",
  ANALYZING = "ANALYZING",
  REASONED = "REASONED",
  UNCERTAIN = "UNCERTAIN",
  BLOCKED = "BLOCKED",
}

export enum IntelligenceConfidenceLevel {
  UNKNOWN = "UNKNOWN",
  LOW = "LOW",
  MEDIUM = "MEDIUM",
  HIGH = "HIGH",
  VERY_HIGH = "VERY_HIGH",
}

export enum IntelligenceEvidenceType {
  NONE = "NONE",
  OBSERVATION = "OBSERVATION",
  CONTEXT = "CONTEXT",
  COMMAND_HISTORY = "COMMAND_HISTORY",
  RUNTIME = "RUNTIME",
  CONSTITUTION = "CONSTITUTION",
}

export enum IntelligenceAttentionLevel {
  NONE = "NONE",
  PASSIVE = "PASSIVE",
  NOTICE = "NOTICE",
  IMPORTANT = "IMPORTANT",
  CRITICAL = "CRITICAL",
}

export interface IntelligenceInsightContract {
  readonly id: string;
  readonly type: IntelligenceInsightType;
  readonly title: string;
  readonly summary: string;
}

export interface IntelligenceRecommendationContract {
  readonly type: IntelligenceRecommendationType;
  readonly id: string | null;
  readonly label: string | null;
}

export interface IntelligenceConfidenceContract {
  readonly level: IntelligenceConfidenceLevel;
  readonly score: number | null;
}

export interface IntelligenceEvidenceContract {
  readonly type: IntelligenceEvidenceType;
  readonly id: string | null;
  readonly label: string | null;
}

export interface IntelligenceReasoningContract {
  readonly state: IntelligenceReasoningState;
  readonly explanation: string | null;
}

export interface IntelligenceAttentionContract {
  readonly level: IntelligenceAttentionLevel;
}

export interface IntelligenceSurfaceStateContract {
  readonly insight: IntelligenceInsightContract | null;

  readonly recommendation:
    IntelligenceRecommendationContract;

  readonly confidence:
    IntelligenceConfidenceContract;

  readonly evidence:
    readonly IntelligenceEvidenceContract[];

  readonly reasoning:
    IntelligenceReasoningContract;

  readonly attention:
    IntelligenceAttentionContract;
}

export interface IntelligenceSurfaceCapabilityContract {
  /**
   * Intelligence Surface may consume Context.
   */
  readonly canConsumeContext: true;

  /**
   * Intelligence Surface may consume Command state.
   */
  readonly canConsumeCommandState: true;

  /**
   * Intelligence Surface may represent insight.
   */
  readonly canRepresentInsight: true;

  /**
   * Intelligence Surface may represent recommendation.
   */
  readonly canRepresentRecommendation: true;

  /**
   * Intelligence Surface may represent reasoning.
   */
  readonly canRepresentReasoning: true;

  /**
   * Intelligence Surface may represent evidence.
   */
  readonly canRepresentEvidence: true;

  /**
   * Intelligence Surface does not execute intelligence.
   */
  readonly canExecuteIntelligence: false;

  /**
   * Intelligence Surface does not execute commands.
   */
  readonly canExecuteCommand: false;

  /**
   * Intelligence Surface does not own the intelligence engine.
   */
  readonly ownsIntelligenceEngine: false;

  /**
   * Intelligence Surface does not own Reality.
   */
  readonly ownsRealityRenderer: false;

  /**
   * Intelligence Surface does not own Presence.
   */
  readonly ownsPresenceRenderer: false;
}

export interface IntelligenceSurfaceContract {
  readonly schemaVersion:
    typeof INTELLIGENCE_SURFACE_CONTRACT_SCHEMA_VERSION;

  readonly id:
    typeof INTELLIGENCE_SURFACE_CONTRACT_ID;

  readonly layer:
    IntelligenceSurfaceLayer.INTELLIGENCE;

  readonly required: true;

  readonly capability:
    IntelligenceSurfaceCapabilityContract;

  readonly defaultState:
    IntelligenceSurfaceStateContract;
}

export const INTELLIGENCE_SURFACE_CAPABILITIES:
  IntelligenceSurfaceCapabilityContract = {
    canConsumeContext: true,

    canConsumeCommandState: true,

    canRepresentInsight: true,

    canRepresentRecommendation: true,

    canRepresentReasoning: true,

    canRepresentEvidence: true,

    canExecuteIntelligence: false,

    canExecuteCommand: false,

    ownsIntelligenceEngine: false,

    ownsRealityRenderer: false,

    ownsPresenceRenderer: false,
  };

export const DEFAULT_INTELLIGENCE_CONFIDENCE:
  IntelligenceConfidenceContract = {
    level:
      IntelligenceConfidenceLevel.UNKNOWN,

    score: null,
  };

export const DEFAULT_INTELLIGENCE_RECOMMENDATION:
  IntelligenceRecommendationContract = {
    type:
      IntelligenceRecommendationType.NONE,

    id: null,

    label: null,
  };

export const DEFAULT_INTELLIGENCE_REASONING:
  IntelligenceReasoningContract = {
    state:
      IntelligenceReasoningState.IDLE,

    explanation: null,
  };

export const DEFAULT_INTELLIGENCE_ATTENTION:
  IntelligenceAttentionContract = {
    level:
      IntelligenceAttentionLevel.NONE,
  };

export const DEFAULT_INTELLIGENCE_SURFACE_STATE:
  IntelligenceSurfaceStateContract = {
    insight: null,

    recommendation:
      DEFAULT_INTELLIGENCE_RECOMMENDATION,

    confidence:
      DEFAULT_INTELLIGENCE_CONFIDENCE,

    evidence: [],

    reasoning:
      DEFAULT_INTELLIGENCE_REASONING,

    attention:
      DEFAULT_INTELLIGENCE_ATTENTION,
  };

export const INTELLIGENCE_SURFACE_CONTRACT:
  IntelligenceSurfaceContract = {
    schemaVersion:
      INTELLIGENCE_SURFACE_CONTRACT_SCHEMA_VERSION,

    id:
      INTELLIGENCE_SURFACE_CONTRACT_ID,

    layer:
      IntelligenceSurfaceLayer.INTELLIGENCE,

    required: true,

    capability:
      INTELLIGENCE_SURFACE_CAPABILITIES,

    defaultState:
      DEFAULT_INTELLIGENCE_SURFACE_STATE,
  };

export function createIntelligenceInsight(
  id: string,
  type: IntelligenceInsightType,
  title: string,
  summary: string,
): IntelligenceInsightContract {
  return {
    id,
    type,
    title,
    summary,
  };
}

export function createIntelligenceRecommendation(
  type: IntelligenceRecommendationType,
  id: string,
  label: string,
): IntelligenceRecommendationContract {
  return {
    type,
    id,
    label,
  };
}

export function createIntelligenceEvidence(
  type: IntelligenceEvidenceType,
  id: string,
  label: string,
): IntelligenceEvidenceContract {
  return {
    type,
    id,
    label,
  };
}

export function createIntelligenceConfidence(
  level: IntelligenceConfidenceLevel,
  score: number | null,
): IntelligenceConfidenceContract {
  return {
    level,
    score,
  };
}

export function validateIntelligenceConfidence(
  confidence:
    IntelligenceConfidenceContract,
): boolean {
  if (
    confidence.level ===
      IntelligenceConfidenceLevel.UNKNOWN
  ) {
    return confidence.score === null;
  }

  if (confidence.score === null) {
    return true;
  }

  return (
    confidence.score >= 0 &&
    confidence.score <= 1
  );
}

export function validateIntelligenceEvidence(
  evidence:
    IntelligenceEvidenceContract[],
): boolean {
  return evidence.every(
    (item) => {
      if (
        item.type ===
        IntelligenceEvidenceType.NONE
      ) {
        return (
          item.id === null &&
          item.label === null
        );
      }

      return Boolean(
        item.id &&
        item.label,
      );
    },
  );
}

export function validateIntelligenceSurfaceCapabilities(
  capability:
    IntelligenceSurfaceCapabilityContract,
): boolean {
  return (
    capability.canConsumeContext === true &&
    capability.canConsumeCommandState === true &&
    capability.canRepresentInsight === true &&
    capability.canRepresentRecommendation === true &&
    capability.canRepresentReasoning === true &&
    capability.canRepresentEvidence === true &&
    capability.canExecuteIntelligence === false &&
    capability.canExecuteCommand === false &&
    capability.ownsIntelligenceEngine === false &&
    capability.ownsRealityRenderer === false &&
    capability.ownsPresenceRenderer === false
  );
}

export function validateIntelligenceSurfaceState(
  state:
    IntelligenceSurfaceStateContract,
): boolean {
  return (
    validateIntelligenceConfidence(
      state.confidence,
    ) &&
    validateIntelligenceEvidence(
      state.evidence,
    )
  );
}

export function validateIntelligenceSurfaceContract(
  contract:
    IntelligenceSurfaceContract,
): boolean {
  return (
    contract.schemaVersion ===
      INTELLIGENCE_SURFACE_CONTRACT_SCHEMA_VERSION &&
    contract.id ===
      INTELLIGENCE_SURFACE_CONTRACT_ID &&
    contract.layer ===
      IntelligenceSurfaceLayer.INTELLIGENCE &&
    contract.required === true &&
    validateIntelligenceSurfaceCapabilities(
      contract.capability,
    ) &&
    validateIntelligenceSurfaceState(
      contract.defaultState,
    )
  );
}
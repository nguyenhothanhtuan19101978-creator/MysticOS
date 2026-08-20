import {
  describe,
  expect,
  it,
} from "vitest";

import {
  INTELLIGENCE_SURFACE_CONTRACT,
  INTELLIGENCE_SURFACE_CONTRACT_ID,
  INTELLIGENCE_SURFACE_CAPABILITIES,
  DEFAULT_INTELLIGENCE_SURFACE_STATE,

  IntelligenceAttentionLevel,
  IntelligenceConfidenceLevel,
  IntelligenceEvidenceType,
  IntelligenceInsightType,
  IntelligenceReasoningState,
  IntelligenceRecommendationType,
  IntelligenceSurfaceLayer,

  createIntelligenceInsight,
  createIntelligenceRecommendation,
  createIntelligenceEvidence,
  createIntelligenceConfidence,

  validateIntelligenceConfidence,
  validateIntelligenceEvidence,
  validateIntelligenceSurfaceCapabilities,
  validateIntelligenceSurfaceState,
  validateIntelligenceSurfaceContract,
} from "../IntelligenceSurfaceContract";

describe(
  "MCK-UI-SCREEN-001.5 â€” Intelligence Surface Contract",
  () => {
    it("defines the canonical contract identity", () => {
      expect(
        INTELLIGENCE_SURFACE_CONTRACT_ID,
      ).toBe(
        "MCK-UI-SCREEN-001.5",
      );

      expect(
        INTELLIGENCE_SURFACE_CONTRACT.schemaVersion,
      ).toBe("1.0");
    });

    it("defines Intelligence as the canonical layer", () => {
      expect(
        INTELLIGENCE_SURFACE_CONTRACT.layer,
      ).toBe(
        IntelligenceSurfaceLayer.INTELLIGENCE,
      );

      expect(
        INTELLIGENCE_SURFACE_CONTRACT.required,
      ).toBe(true);
    });

    it("can consume Context", () => {
      expect(
        INTELLIGENCE_SURFACE_CAPABILITIES
          .canConsumeContext,
      ).toBe(true);
    });

    it("can consume Command state", () => {
      expect(
        INTELLIGENCE_SURFACE_CAPABILITIES
          .canConsumeCommandState,
      ).toBe(true);
    });

    it("can represent insight", () => {
      expect(
        INTELLIGENCE_SURFACE_CAPABILITIES
          .canRepresentInsight,
      ).toBe(true);
    });

    it("can represent recommendation", () => {
      expect(
        INTELLIGENCE_SURFACE_CAPABILITIES
          .canRepresentRecommendation,
      ).toBe(true);
    });

    it("can represent reasoning", () => {
      expect(
        INTELLIGENCE_SURFACE_CAPABILITIES
          .canRepresentReasoning,
      ).toBe(true);
    });

    it("can represent evidence", () => {
      expect(
        INTELLIGENCE_SURFACE_CAPABILITIES
          .canRepresentEvidence,
      ).toBe(true);
    });

    it("cannot execute intelligence", () => {
      expect(
        INTELLIGENCE_SURFACE_CAPABILITIES
          .canExecuteIntelligence,
      ).toBe(false);
    });

    it("cannot execute commands", () => {
      expect(
        INTELLIGENCE_SURFACE_CAPABILITIES
          .canExecuteCommand,
      ).toBe(false);
    });

    it("does not own intelligence engine", () => {
      expect(
        INTELLIGENCE_SURFACE_CAPABILITIES
          .ownsIntelligenceEngine,
      ).toBe(false);
    });

    it("does not own Reality renderer", () => {
      expect(
        INTELLIGENCE_SURFACE_CAPABILITIES
          .ownsRealityRenderer,
      ).toBe(false);
    });

    it("does not own Presence renderer", () => {
      expect(
        INTELLIGENCE_SURFACE_CAPABILITIES
          .ownsPresenceRenderer,
      ).toBe(false);
    });

    it("starts without an insight", () => {
      expect(
        DEFAULT_INTELLIGENCE_SURFACE_STATE
          .insight,
      ).toBeNull();
    });

    it("starts without a recommendation", () => {
      expect(
        DEFAULT_INTELLIGENCE_SURFACE_STATE
          .recommendation.type,
      ).toBe(
        IntelligenceRecommendationType.NONE,
      );
    });

    it("starts with unknown confidence", () => {
      expect(
        DEFAULT_INTELLIGENCE_SURFACE_STATE
          .confidence.level,
      ).toBe(
        IntelligenceConfidenceLevel.UNKNOWN,
      );

      expect(
        DEFAULT_INTELLIGENCE_SURFACE_STATE
          .confidence.score,
      ).toBeNull();
    });

    it("starts without evidence", () => {
      expect(
        DEFAULT_INTELLIGENCE_SURFACE_STATE
          .evidence,
      ).toEqual([]);
    });

    it("starts in IDLE reasoning state", () => {
      expect(
        DEFAULT_INTELLIGENCE_SURFACE_STATE
          .reasoning.state,
      ).toBe(
        IntelligenceReasoningState.IDLE,
      );
    });

    it("starts without attention request", () => {
      expect(
        DEFAULT_INTELLIGENCE_SURFACE_STATE
          .attention.level,
      ).toBe(
        IntelligenceAttentionLevel.NONE,
      );
    });

    it("creates an insight", () => {
      const insight =
        createIntelligenceInsight(
          "insight-001",
          IntelligenceInsightType.ANALYSIS,
          "Route Analysis",
          "Route requires review.",
        );

      expect(insight).toEqual({
        id: "insight-001",
        type:
          IntelligenceInsightType.ANALYSIS,
        title: "Route Analysis",
        summary:
          "Route requires review.",
      });
    });

    it("creates a recommendation", () => {
      const recommendation =
        createIntelligenceRecommendation(
          IntelligenceRecommendationType.SUGGESTION,
          "recommendation-001",
          "Review route",
        );

      expect(recommendation).toEqual({
        type:
          IntelligenceRecommendationType.SUGGESTION,
        id: "recommendation-001",
        label: "Review route",
      });
    });

    it("creates evidence", () => {
      const evidence =
        createIntelligenceEvidence(
          IntelligenceEvidenceType.RUNTIME,
          "runtime-001",
          "Runtime observation",
        );

      expect(evidence).toEqual({
        type:
          IntelligenceEvidenceType.RUNTIME,
        id: "runtime-001",
        label: "Runtime observation",
      });
    });

    it("creates confidence", () => {
      const confidence =
        createIntelligenceConfidence(
          IntelligenceConfidenceLevel.HIGH,
          0.9,
        );

      expect(confidence).toEqual({
        level:
          IntelligenceConfidenceLevel.HIGH,
        score: 0.9,
      });
    });

    it("accepts a normalized confidence score", () => {
      expect(
        validateIntelligenceConfidence({
          level:
            IntelligenceConfidenceLevel.HIGH,
          score: 0.9,
        }),
      ).toBe(true);
    });

    it("rejects an invalid confidence score", () => {
      expect(
        validateIntelligenceConfidence({
          level:
            IntelligenceConfidenceLevel.HIGH,
          score: 1.5,
        }),
      ).toBe(false);
    });

    it("requires unknown confidence to have no score", () => {
      expect(
        validateIntelligenceConfidence({
          level:
            IntelligenceConfidenceLevel.UNKNOWN,
          score: 0.5,
        }),
      ).toBe(false);
    });

    it("validates evidence", () => {
      expect(
        validateIntelligenceEvidence([
          {
            type:
              IntelligenceEvidenceType.RUNTIME,
            id: "runtime-001",
            label: "Runtime",
          },
        ]),
      ).toBe(true);
    });

    it("rejects malformed NONE evidence", () => {
      expect(
        validateIntelligenceEvidence([
          {
            type:
              IntelligenceEvidenceType.NONE,
            id: "invalid",
            label: null,
          },
        ]),
      ).toBe(false);
    });

    it("validates the capability boundary", () => {
      expect(
        validateIntelligenceSurfaceCapabilities(
          INTELLIGENCE_SURFACE_CAPABILITIES,
        ),
      ).toBe(true);
    });

    it("rejects intelligence engine ownership", () => {
      const invalid = {
        ...INTELLIGENCE_SURFACE_CAPABILITIES,
        ownsIntelligenceEngine: true,
      } as typeof INTELLIGENCE_SURFACE_CAPABILITIES;

      expect(
        validateIntelligenceSurfaceCapabilities(
          invalid,
        ),
      ).toBe(false);
    });

    it("rejects command execution ownership", () => {
      const invalid = {
        ...INTELLIGENCE_SURFACE_CAPABILITIES,
        canExecuteCommand: true,
      } as typeof INTELLIGENCE_SURFACE_CAPABILITIES;

      expect(
        validateIntelligenceSurfaceCapabilities(
          invalid,
        ),
      ).toBe(false);
    });

    it("validates the default state", () => {
      expect(
        validateIntelligenceSurfaceState(
          DEFAULT_INTELLIGENCE_SURFACE_STATE,
        ),
      ).toBe(true);
    });

    it("validates the complete contract", () => {
      expect(
        validateIntelligenceSurfaceContract(
          INTELLIGENCE_SURFACE_CONTRACT,
        ),
      ).toBe(true);
    });

    it("rejects an invalid contract identity", () => {
      const invalid = {
        ...INTELLIGENCE_SURFACE_CONTRACT,
        id: "INVALID",
      } as typeof INTELLIGENCE_SURFACE_CONTRACT;

      expect(
        validateIntelligenceSurfaceContract(
          invalid,
        ),
      ).toBe(false);
    });
  },
);


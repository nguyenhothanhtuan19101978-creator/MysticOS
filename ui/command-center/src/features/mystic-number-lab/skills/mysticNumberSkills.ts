import type { AgentSkill, AgentSkillCapabilityType } from "../../../core/agent/skill/AgentSkill";

export type MysticNumberSkillPriority = "P0" | "P1";
export type MysticNumberSkillLifecycle = "DOCUMENTED" | "IMPLEMENTED" | "DEPRECATED";

export interface MysticNumberSkillDescriptor {
    readonly skillId: string;
    readonly version: string;
    readonly name: string;
    readonly description: string;
    readonly priority: MysticNumberSkillPriority;
    readonly capabilityType: AgentSkillCapabilityType;
    readonly lifecycle: MysticNumberSkillLifecycle;
    readonly executable: boolean;
    readonly requiresApproval: boolean;
    readonly governanceLevel: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
}

const definitions: readonly MysticNumberSkillDescriptor[] = [
    ["MN-01","Statistical Research","Coordinate reproducible statistical research and evidence synthesis.","P0","ANALYSIS"],
    ["MN-02","Probability Engine","Define sample spaces, probability models and chance baselines.","P0","ANALYSIS"],
    ["MN-03","Frequency Analysis","Compute descriptive frequencies without implying predictive advantage.","P0","ANALYSIS"],
    ["MN-04","Hypothesis Testing","Specify and evaluate statistical hypotheses with assumptions and effect sizes.","P0","ANALYSIS"],
    ["MN-05","Bayesian Analysis","Specify priors, likelihoods, posterior diagnostics and uncertainty.","P0","ANALYSIS"],
    ["MN-06","Statistical Diagnostics","Check assumptions, residuals, calibration and model adequacy.","P0","ANALYSIS"],
    ["MN-07","Time Series Analysis","Evaluate temporal structure while guarding against spurious patterns.","P1","ANALYSIS"],
    ["MN-08","Monte Carlo Simulation","Run reproducible simulations against explicit probability models.","P1","ANALYSIS"],
    ["MN-09","Multiple Testing Correction","Control false discoveries across families of exploratory comparisons.","P0","GOVERNANCE"],
    ["MN-10","Walk-forward Validation","Evaluate methods with strictly chronological out-of-sample splits.","P0","GOVERNANCE"],
    ["MN-11","Overfitting Detection","Assess selection bias, instability and backtest overfitting.","P0","GOVERNANCE"],
    ["MN-12","Data Leakage Audit","Detect look-ahead, target leakage and contaminated evaluation boundaries.","P0","GOVERNANCE"],
    ["MN-13","Model Drift Monitor","Monitor changes in data and method behavior over time.","P1","ANALYSIS"],
    ["MN-14","Experiment Registry","Track immutable datasets, hypotheses, methods and experiment outcomes.","P1","GOVERNANCE"],
    ["MN-15","Autonomous Research Operator","Coordinate bounded research tasks with evidence and audit gates.","P1","PLANNING"]
].map(([skillId,name,description,priority,capabilityType]) => ({
    skillId, version: "1.0.0", name, description, priority,
    capabilityType, lifecycle: "DOCUMENTED", executable: false,
    requiresApproval: true, governanceLevel: "HIGH"
} as MysticNumberSkillDescriptor));

export const MYSTIC_NUMBER_SKILLS: readonly MysticNumberSkillDescriptor[] = Object.freeze(
    definitions.map(item => Object.freeze({ ...item }))
);

export function toAgentSkillMetadata(
    skill: MysticNumberSkillDescriptor,
    providerAgentId: string,
    createdAt: number
): AgentSkill {
    if (!providerAgentId.trim()) throw new Error("providerAgentId is required.");
    if (!Number.isFinite(createdAt) || createdAt < 0) throw new Error("createdAt must be a non-negative timestamp.");
    return {
        skillId: skill.skillId,
        name: skill.name,
        description: skill.description,
        capabilityType: skill.capabilityType,
        version: skill.version,
        providerAgentId,
        requirements: [],
        confidence: 0,
        status: skill.executable && skill.lifecycle === "IMPLEMENTED" ? "ACTIVE" : "SUSPENDED",
        governance: {
            requiresApproval: skill.requiresApproval,
            governanceLevel: skill.governanceLevel,
            constitutionalReference: "MYSTIC_NUMBER_LAB_STATISTICAL_INTEGRITY"
        },
        createdAt
    };
}

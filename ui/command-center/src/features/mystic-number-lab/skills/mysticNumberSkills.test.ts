import { describe, expect, it } from "vitest";
import { MYSTIC_NUMBER_SKILLS, toAgentSkillMetadata } from "./mysticNumberSkills";

describe("Mystic Number Lab skill catalog", () => {
    it("contains all 15 unique MN skills with P0/P1 priorities", () => {
        expect(MYSTIC_NUMBER_SKILLS).toHaveLength(15);
        expect(new Set(MYSTIC_NUMBER_SKILLS.map(skill => skill.skillId)).size).toBe(15);
        expect(MYSTIC_NUMBER_SKILLS.every(skill => /^MN-\d{2}$/.test(skill.skillId))).toBe(true);
        expect(MYSTIC_NUMBER_SKILLS.every(skill => skill.version === "1.0.0")).toBe(true);
        expect(MYSTIC_NUMBER_SKILLS.filter(skill => skill.priority === "P0")).toHaveLength(10);
        expect(MYSTIC_NUMBER_SKILLS.filter(skill => skill.priority === "P1")).toHaveLength(5);
    });

    it("does not advertise documentation-only skills as executable", () => {
        expect(MYSTIC_NUMBER_SKILLS.every(skill => !skill.executable && skill.lifecycle === "DOCUMENTED")).toBe(true);
    });

    it("maps descriptors to the existing AgentSkill metadata contract without activating unimplemented skills", () => {
        const mapped = toAgentSkillMetadata(MYSTIC_NUMBER_SKILLS[0], "number-lab-research-agent", 123);
        expect(mapped).toMatchObject({
            skillId: "MN-01",
            providerAgentId: "number-lab-research-agent",
            status: "SUSPENDED",
            confidence: 0,
            createdAt: 123,
            governance: { requiresApproval: true, governanceLevel: "HIGH" }
        });
    });

    it("rejects missing provider identity and invalid creation timestamp", () => {
        expect(() => toAgentSkillMetadata(MYSTIC_NUMBER_SKILLS[0], " ", 123)).toThrow();
        expect(() => toAgentSkillMetadata(MYSTIC_NUMBER_SKILLS[0], "agent", -1)).toThrow();
    });
});

import { describe, expect, it } from "vitest";
import { generateIidCategoricalPermutationSurrogates } from "./NullModels";

describe("NullModels", () => {
    describe("generateIidCategoricalPermutationSurrogates", () => {
        const base = {
            observations: ["07", "12", "07", "34", "12", "07"],
            replicates: 8,
            seed: "p4-fixture-seed",
            exchangeability: {
                declared: true,
                rationale: "Fixture assumes observations are exchangeable under the stated IID categorical null."
            }
        } as const;

        it("returns a versioned null descriptor and the requested number of surrogates", () => {
            const result = generateIidCategoricalPermutationSurrogates(base);

            expect(result.model).toEqual({
                id: "iid-categorical-permutation",
                version: "1.0.0"
            });
            expect(result.replicates).toHaveLength(8);
            expect(result.seed).toBe(base.seed);
            expect(result.algorithm).toBe("fisher-yates-xorshift32-v1");
            expect(result.preservedProperties).toEqual([
                "observation-count",
                "categorical-marginal-counts"
            ]);
            expect(result.disruptedProperties).toEqual(["original-observation-order"]);
        });

        it("preserves every category count and exact digit-string identity", () => {
            const result = generateIidCategoricalPermutationSurrogates(base);
            const expectedCounts = new Map<string, number>();
            base.observations.forEach(value => {
                expectedCounts.set(value, (expectedCounts.get(value) ?? 0) + 1);
            });

            result.replicates.forEach(surrogate => {
                expect(surrogate).toHaveLength(base.observations.length);
                const actualCounts = new Map<string, number>();
                surrogate.forEach(value => {
                    actualCounts.set(value, (actualCounts.get(value) ?? 0) + 1);
                });
                expect(actualCounts).toEqual(expectedCounts);
                expect(surrogate).toContain("07");
            });
        });

        it("is deterministic for the same seed and input", () => {
            expect(generateIidCategoricalPermutationSurrogates(base))
                .toEqual(generateIidCategoricalPermutationSurrogates(base));
        });

        it("changes generated sequences when the seed changes", () => {
            const first = generateIidCategoricalPermutationSurrogates(base);
            const second = generateIidCategoricalPermutationSurrogates({
                ...base,
                seed: "different-seed"
            });

            expect(second.replicates).not.toEqual(first.replicates);
        });

        it("does not mutate the supplied observations", () => {
            const observations = [...base.observations];
            generateIidCategoricalPermutationSurrogates({
                ...base,
                observations
            });
            expect(observations).toEqual(base.observations);
        });

        it("rejects data without an explicit exchangeability declaration", () => {
            expect(() => generateIidCategoricalPermutationSurrogates({
                ...base,
                exchangeability: {
                    declared: false,
                    rationale: "Not exchangeable."
                }
            })).toThrow(/exchangeability/i);
        });

        it("rejects a missing rationale", () => {
            expect(() => generateIidCategoricalPermutationSurrogates({
                ...base,
                exchangeability: {
                    declared: true,
                    rationale: " "
                }
            })).toThrow(/rationale/i);
        });

        it("rejects too few observations and invalid replicate counts", () => {
            expect(() => generateIidCategoricalPermutationSurrogates({
                ...base,
                observations: ["07"]
            })).toThrow(/at least two/i);
            expect(() => generateIidCategoricalPermutationSurrogates({
                ...base,
                replicates: 0
            })).toThrow(/replicates/i);
        });

        it("rejects empty categories and invalid seeds", () => {
            expect(() => generateIidCategoricalPermutationSurrogates({
                ...base,
                observations: ["07", ""]
            })).toThrow(/non-empty categorical/i);
            expect(() => generateIidCategoricalPermutationSurrogates({
                ...base,
                seed: " "
            })).toThrow(/seed/i);
        });
    });
});

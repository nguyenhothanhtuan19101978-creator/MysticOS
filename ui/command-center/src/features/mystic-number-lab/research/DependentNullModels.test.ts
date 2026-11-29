import { describe, expect, it } from "vitest";
import {
    generateBlockPermutationSurrogates,
    generateCircularShiftSurrogates,
    generateStationaryBootstrapSurrogates
} from "./NullModels";

const observations = ["07", "12", "07", "34", "12", "07", "56", "34"];

const dependence = {
    declared: true,
    rationale: "Fixture assumes a stationary sequence under the specified dependence-preserving null."
} as const;

const base = {
    observations,
    replicates: 8,
    seed: "p4-dependent-fixture",
    dependence
} as const;

describe("NullModels dependent-sequence surrogates", () => {
    describe("generateCircularShiftSurrogates", () => {
        it("returns a versioned circular-shift model and metadata", () => {
            const result = generateCircularShiftSurrogates(base);

            expect(result.model).toEqual({
                id: "circular-shift",
                version: "1.0.0"
            });
            expect(result.replicates).toHaveLength(8);
            expect(result.seed).toBe(base.seed);
            expect(result.algorithm).toBe("circular-offset-xorshift32-v1");
            expect(result.preservedProperties).toContain("cyclic-observation-order");
            expect(result.disruptedProperties).toContain("absolute-time-origin");
            expect(result.boundary).toEqual({
                mode: "circular-wrap",
                wrapAroundSeamCount: 1,
                seamSensitivity: "metric-dependent",
                seamHandling: "not-applied-by-sampler"
            });
            expect(result.replicateMetadata).toHaveLength(base.replicates);
            for (const metadata of result.replicateMetadata) {
                expect(metadata.offset).toBeGreaterThan(0);
                expect(metadata.offset).toBeLessThan(observations.length);
                expect(metadata.seamAfterIndex).toBe(observations.length - metadata.offset - 1);
            }
        });

        it("preserves every observation and the exact cyclic order under rotation", () => {
            const result = generateCircularShiftSurrogates(base);

            for (const surrogate of result.replicates) {
                expect([...surrogate].sort()).toEqual([...observations].sort());
                const isNonZeroRotation = Array.from(
                    { length: observations.length - 1 },
                    (_, index) => index + 1
                ).some(offset => surrogate.every(
                    (value, index) => value === observations[(offset + index) % observations.length]
                ));
                expect(isNonZeroRotation).toBe(true);
            }
        });

        it("uses non-zero offsets and is deterministic for the same seed", () => {
            const first = generateCircularShiftSurrogates(base);
            const second = generateCircularShiftSurrogates(base);

            expect(first.replicates).toEqual(second.replicates);
            expect(first.replicates.every(value => value.join("|") !== observations.join("|"))).toBe(true);
        });

        it("does not mutate the input observations", () => {
            const original = [...observations];

            generateCircularShiftSurrogates(base);

            expect(observations).toEqual(original);
        });

        it("requires a declared dependence/stationarity rationale", () => {
            expect(() => generateCircularShiftSurrogates({
                ...base,
                dependence: { declared: false, rationale: "Not justified." }
            })).toThrow(/declaration/i);
            expect(() => generateCircularShiftSurrogates({
                ...base,
                dependence: { declared: true, rationale: "  " }
            })).toThrow(/rationale/i);
        });

        it("rejects too few observations and invalid replicate counts", () => {
            expect(() => generateCircularShiftSurrogates({
                ...base,
                observations: ["07"]
            })).toThrow(/at least two/i);
            expect(() => generateCircularShiftSurrogates({
                ...base,
                replicates: 0
            })).toThrow(/replicates/i);
        });
    });

    describe("generateBlockPermutationSurrogates", () => {
        it("returns a versioned block-permutation model and metadata", () => {
            const result = generateBlockPermutationSurrogates({
                ...base,
                blockLength: 2
            });

            expect(result.model).toEqual({
                id: "block-permutation",
                version: "1.0.0"
            });
            expect(result.replicates).toHaveLength(8);
            expect(result.blockLength).toBe(2);
            expect(result.algorithm).toBe("fisher-yates-blocks-xorshift32-v1");
            expect(result.preservedProperties).toContain("within-block-order");
            expect(result.disruptedProperties).toContain("between-block-order");
        });

        it("preserves each block internally and the complete observation multiset", () => {
            const result = generateBlockPermutationSurrogates({
                ...base,
                blockLength: 2
            });
            const originalBlocks = Array.from(
                { length: observations.length / 2 },
                (_, index) => observations.slice(index * 2, index * 2 + 2).join("|")
            );

            for (const surrogate of result.replicates) {
                expect([...surrogate].sort()).toEqual([...observations].sort());
                const surrogateBlocks = Array.from(
                    { length: surrogate.length / 2 },
                    (_, index) => surrogate.slice(index * 2, index * 2 + 2).join("|")
                );
                expect([...surrogateBlocks].sort()).toEqual([...originalBlocks].sort());
            }
        });

        it("is deterministic for the same seed and does not mutate input", () => {
            const input = { ...base, blockLength: 2 };
            const original = [...observations];

            expect(generateBlockPermutationSurrogates(input).replicates)
                .toEqual(generateBlockPermutationSurrogates(input).replicates);
            expect(observations).toEqual(original);
        });

        it("requires a declared block-exchangeability rationale", () => {
            expect(() => generateBlockPermutationSurrogates({
                ...base,
                blockLength: 2,
                dependence: { declared: false, rationale: "Blocks are not exchangeable." }
            })).toThrow(/declaration/i);
            expect(() => generateBlockPermutationSurrogates({
                ...base,
                blockLength: 2,
                dependence: { declared: true, rationale: "" }
            })).toThrow(/rationale/i);
        });

        it("rejects block lengths that are unsafe, too short, too long, or do not divide the series", () => {
            for (const blockLength of [0, 1, 3, 8, 9, 1.5]) {
                expect(() => generateBlockPermutationSurrogates({
                    ...base,
                    blockLength
                })).toThrow(/blockLength/i);
            }
        });

        it("rejects invalid observation values and replicate counts", () => {
            expect(() => generateBlockPermutationSurrogates({
                ...base,
                blockLength: 2,
                observations: ["07", ""]
            })).toThrow(/non-empty/i);
            expect(() => generateBlockPermutationSurrogates({
                ...base,
                blockLength: 2,
                replicates: -1
            })).toThrow(/replicates/i);
        });
    });


    describe("generateStationaryBootstrapSurrogates", () => {
        it("returns a versioned stationary-bootstrap model with block metadata", () => {
            const result = generateStationaryBootstrapSurrogates({
                ...base,
                expectedBlockLength: 3
            });

            expect(result.model).toEqual({
                id: "stationary-bootstrap",
                version: "1.0.0"
            });
            expect(result.replicates).toHaveLength(base.replicates);
            expect(result.expectedBlockLength).toBe(3);
            expect(result.seed).toBe(base.seed);
            expect(result.algorithm).toBe("stationary-geometric-blocks-circular-xorshift32-v1");
            expect(result.boundary.mode).toBe("circular-wrap");
            expect(result.actualBlockLengths).toHaveLength(base.replicates);
            expect(result.blockCount).toHaveLength(base.replicates);
            result.actualBlockLengths.forEach((lengths, index) => {
                expect(lengths.length).toBe(result.blockCount[index]);
                expect(lengths.every(length => Number.isSafeInteger(length) && length >= 1)).toBe(true);
                expect(lengths.reduce((sum, length) => sum + length, 0)).toBe(observations.length);
            });
        });

        it("produces exactly N observations without requiring divisibility", () => {
            const result = generateStationaryBootstrapSurrogates({
                ...base,
                observations: observations.slice(0, 7),
                expectedBlockLength: 3
            });

            expect(result.replicates.every(sample => sample.length === 7)).toBe(true);
            expect(result.actualBlockLengths.every(lengths =>
                lengths.reduce((sum, length) => sum + length, 0) === 7
            )).toBe(true);
        });

        it("is deterministic for the same seed and does not mutate input", () => {
            const input = { ...base, expectedBlockLength: 3 };
            const original = [...observations];

            expect(generateStationaryBootstrapSurrogates(input).replicates)
                .toEqual(generateStationaryBootstrapSurrogates(input).replicates);
            expect(generateStationaryBootstrapSurrogates(input).actualBlockLengths)
                .toEqual(generateStationaryBootstrapSurrogates(input).actualBlockLengths);
            expect(observations).toEqual(original);
        });

        it("preserves values from the observed series and reports resampling properties", () => {
            const result = generateStationaryBootstrapSurrogates({
                ...base,
                expectedBlockLength: 3
            });

            for (const surrogate of result.replicates) {
                expect(surrogate).toHaveLength(observations.length);
                expect(surrogate.every(value => observations.includes(value))).toBe(true);
            }
            expect(result.preservedProperties).toContain("observation-count");
            expect(result.preservedProperties).toContain("within-block-order");
            expect(result.disruptedProperties).toContain("original-observation-positions");
        });

        it("requires an explicit dependence rationale", () => {
            expect(() => generateStationaryBootstrapSurrogates({
                ...base,
                expectedBlockLength: 3,
                dependence: { declared: false, rationale: "No justification." }
            })).toThrow(/declaration/i);
            expect(() => generateStationaryBootstrapSurrogates({
                ...base,
                expectedBlockLength: 3,
                dependence: { declared: true, rationale: " " }
            })).toThrow(/rationale/i);
        });

        it("rejects invalid expected block lengths and input sizes", () => {
            for (const expectedBlockLength of [0, -1, Number.NaN, Number.POSITIVE_INFINITY]) {
                expect(() => generateStationaryBootstrapSurrogates({
                    ...base,
                    expectedBlockLength
                })).toThrow(/expectedBlockLength/i);
            }
            expect(() => generateStationaryBootstrapSurrogates({
                ...base,
                observations: ["x"],
                expectedBlockLength: 3
            })).toThrow(/at least two/i);
            expect(() => generateStationaryBootstrapSurrogates({
                ...base,
                replicates: 0,
                expectedBlockLength: 3
            })).toThrow(/replicates/i);
        });
    });

});
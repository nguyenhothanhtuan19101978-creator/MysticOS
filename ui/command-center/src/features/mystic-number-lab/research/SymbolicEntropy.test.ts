import { describe, expect, it } from "vitest";
import {
    calculateBlockEntropy,
    calculateConditionalEntropy,
    calculateShannonEntropy
} from "./SymbolicEntropy";

describe("SymbolicEntropy", () => {
    it("calculates empirical Shannon entropy in bits over an explicit alphabet", () => {
        const result = calculateShannonEntropy({
            symbols: ["A", "A", "B", "B"],
            alphabet: ["A", "B", "C"]
        });

        expect(result.entropyBits).toBe(1);
        expect(result.observationCount).toBe(4);
        expect(result.alphabet).toEqual(["A", "B", "C"]);
        expect(result.counts).toEqual({ A: 2, B: 2, C: 0 });
        expect(result.methodId).toBe("empirical-shannon-entropy");
        expect(result.methodVersion).toBe("1.0.0");
    });

    it("returns zero entropy for a deterministic sequence", () => {
        expect(calculateShannonEntropy({
            symbols: ["X", "X", "X"],
            alphabet: ["X", "Y"]
        }).entropyBits).toBe(0);
    });

    it("rejects empty samples, duplicate alphabets and symbols outside the declared alphabet", () => {
        expect(() => calculateShannonEntropy({ symbols: [], alphabet: ["A"] })).toThrow(/empty|observation/i);
        expect(() => calculateShannonEntropy({ symbols: ["A"], alphabet: ["A", "A"] })).toThrow(/duplicate|alphabet/i);
        expect(() => calculateShannonEntropy({ symbols: ["B"], alphabet: ["A"] })).toThrow(/alphabet|symbol/i);
    });

    it("calculates overlapping block entropy with explicit block length and denominator", () => {
        const result = calculateBlockEntropy({
            symbols: ["A", "B", "A"],
            alphabet: ["A", "B"],
            blockLength: 2,
            overlap: true
        });

        expect(result.entropyBits).toBe(1);
        expect(result.blockCount).toBe(2);
        expect(result.blockCounts).toEqual({ AB: 1, BA: 1 });
        expect(result.boundaryPolicy).toBe("drop-incomplete-block");
    });

    it("calculates non-overlapping block entropy and drops the incomplete tail", () => {
        const result = calculateBlockEntropy({
            symbols: ["A", "B", "A", "B", "A"],
            alphabet: ["A", "B"],
            blockLength: 2,
            overlap: false
        });

        expect(result.blockCount).toBe(2);
        expect(result.blockCounts).toEqual({ AB: 2 });
        expect(result.droppedSymbolCount).toBe(1);
        expect(result.entropyBits).toBe(0);
    });

    it("calculates conditional entropy H(X_t | previous k symbols) from observed contexts", () => {
        const result = calculateConditionalEntropy({
            symbols: ["A", "A", "B", "A", "A", "B"],
            alphabet: ["A", "B"],
            historyLength: 1
        });

        expect(result.entropyBits).toBeCloseTo(0.8, 10);
        expect(result.historyLength).toBe(1);
        expect(result.transitionCount).toBe(5);
        expect(result.contextCounts).toEqual({ A: 4, B: 1 });
        expect(result.boundaryPolicy).toBe("drop-initial-history");
    });

    it("reports conditional entropy for a balanced next-symbol distribution", () => {
        const result = calculateConditionalEntropy({
            symbols: ["A", "A", "A", "B", "A"],
            alphabet: ["A", "B"],
            historyLength: 1
        });

        expect(result.entropyBits).toBeGreaterThan(0);
        expect(result.transitionCount).toBe(4);
    });

    it("rejects invalid block and history lengths and insufficient observations", () => {
        expect(() => calculateBlockEntropy({
            symbols: ["A"], alphabet: ["A"], blockLength: 0, overlap: true
        })).toThrow(/blockLength/i);
        expect(() => calculateBlockEntropy({
            symbols: ["A"], alphabet: ["A"], blockLength: 2, overlap: true
        })).toThrow(/insufficient|block/i);
        expect(() => calculateConditionalEntropy({
            symbols: ["A", "B"], alphabet: ["A", "B"], historyLength: 2
        })).toThrow(/insufficient|history/i);
    });

    it("does not mutate caller-owned sequences or alphabets", () => {
        const symbols = ["A", "B", "A"];
        const alphabet = ["A", "B"];
        const symbolsBefore = [...symbols];
        const alphabetBefore = [...alphabet];

        calculateShannonEntropy({ symbols, alphabet });
        calculateBlockEntropy({ symbols, alphabet, blockLength: 2, overlap: true });
        calculateConditionalEntropy({ symbols, alphabet, historyLength: 1 });

        expect(symbols).toEqual(symbolsBefore);
        expect(alphabet).toEqual(alphabetBefore);
    });
});

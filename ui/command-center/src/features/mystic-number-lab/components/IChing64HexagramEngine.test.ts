import { describe, expect, it } from "vitest";
import {
  deriveIChing64Hexagram,
  I_CHING_TRIGRAMS,
  oneBasedModulo,
} from "./IChing64HexagramEngine";

const input = {
  drawDate: "2026-12-27",
  specialPrize: "12345",
  firstPrize: "67890",
} as const;

describe("IChing64HexagramEngine", () => {
  it("derives the same primary and changed hexagrams for the same XSMB draw", () => {
    const first = deriveIChing64Hexagram(input);
    const second = deriveIChing64Hexagram(input);

    expect(first).toEqual(second);
    expect(first.status).toBe("ready");
    if (first.status !== "ready") return;

    expect(first.convention).toBe("fuxi-binary-reference-v1");
    expect(first.dateComponentSum).toBe(2065);
    expect(first.upperTrigramNumber).toBe(2);
    expect(first.lowerTrigramNumber).toBe(3);
    expect(first.movingLine).toBe(4);
    expect(first.primary.lineBitsBottomToTop).toBe("101110");
    expect(first.primary.binaryIndex).toBe(46);
    expect(first.primary.binaryOrder).toBe(47);
    expect(first.primary.upperTrigram.name).toBe("Đoài");
    expect(first.primary.lowerTrigram.name).toBe("Ly");
    expect(first.changed.lineBitsBottomToTop).toBe("101010");
    expect(first.changed.binaryIndex).toBe(42);
    expect(first.changed.upperTrigram.name).toBe("Khảm");
    expect(first.changed.lowerTrigram.name).toBe("Ly");
  });

  it("uses the documented Fuxi eight-trigram binary order", () => {
    expect(
      I_CHING_TRIGRAMS.map((trigram) => [
        trigram.number,
        trigram.name,
        trigram.lineBitsBottomToTop,
      ]),
    ).toEqual([
      [1, "Càn", "111"],
      [2, "Đoài", "110"],
      [3, "Ly", "101"],
      [4, "Chấn", "100"],
      [5, "Tốn", "011"],
      [6, "Khảm", "010"],
      [7, "Cấn", "001"],
      [8, "Khôn", "000"],
    ]);
    expect(
      new Set(I_CHING_TRIGRAMS.map((trigram) => trigram.lineBitsBottomToTop))
        .size,
    ).toBe(8);
  });

  it("maps exact modulo boundaries to the last member of each one-based cycle", () => {
    expect(oneBasedModulo(0, 8)).toBe(8);
    expect(oneBasedModulo(8, 8)).toBe(8);
    expect(oneBasedModulo(9, 8)).toBe(1);
    expect(oneBasedModulo(7, 8)).toBe(7);
    expect(oneBasedModulo(0, 6)).toBe(6);
    expect(oneBasedModulo(6, 6)).toBe(6);
    expect(oneBasedModulo(7, 6)).toBe(1);
    expect(oneBasedModulo(-1, 8)).toBe(7);
  });

  it("covers all 64 unique upper/lower trigram combinations", () => {
    const codes = I_CHING_TRIGRAMS.flatMap((lower) =>
      I_CHING_TRIGRAMS.map(
        (upper) => lower.lineBitsBottomToTop + upper.lineBitsBottomToTop,
      ),
    );

    expect(codes).toHaveLength(64);
    expect(new Set(codes).size).toBe(64);
    expect(codes.every((code) => /^[01]{6}$/.test(code))).toBe(true);
  });

  it("flips exactly the selected line and keeps the result inside 64 hexagrams", () => {
    const result = deriveIChing64Hexagram(input);
    expect(result.status).toBe("ready");
    if (result.status !== "ready") return;

    const primary = result.primary.lineBitsBottomToTop;
    const changed = result.changed.lineBitsBottomToTop;
    const changedPositions = Array.from(
      { length: 6 },
      (_, index) => index,
    ).filter((index) => primary[index] !== changed[index]);

    expect(result.movingLine).toBeGreaterThanOrEqual(1);
    expect(result.movingLine).toBeLessThanOrEqual(6);
    expect(changedPositions).toEqual([result.movingLine - 1]);
    expect(result.primary.binaryIndex).toBeGreaterThanOrEqual(0);
    expect(result.primary.binaryIndex).toBeLessThan(64);
    expect(result.changed.binaryIndex).toBeGreaterThanOrEqual(0);
    expect(result.changed.binaryIndex).toBeLessThan(64);
    expect(result.primary.binaryOrder).toBeGreaterThanOrEqual(1);
    expect(result.primary.binaryOrder).toBeLessThanOrEqual(64);
  });

  it("blocks invalid Gregorian dates and prize strings", () => {
    expect(
      deriveIChing64Hexagram({
        ...input,
        drawDate: "2026-02-30",
      }),
    ).toMatchObject({ status: "blocked" });
    expect(
      deriveIChing64Hexagram({
        ...input,
        specialPrize: "1234",
      }),
    ).toMatchObject({ status: "blocked" });
    expect(
      deriveIChing64Hexagram({
        ...input,
        firstPrize: "1234A",
      }),
    ).toMatchObject({ status: "blocked" });
  });

  it("rejects an invalid modulo modulus", () => {
    expect(() => oneBasedModulo(1, 0)).toThrow(RangeError);
    expect(() => oneBasedModulo(1, -8)).toThrow(RangeError);
  });
});

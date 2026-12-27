import type { XSMBLiveResponse } from "./XSMBLiveDataContract";

export type IChingTrigramNumber = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

export interface IChingTrigram {
  readonly number: IChingTrigramNumber;
  readonly name: string;
  readonly chineseName: string;
  readonly symbol: string;
  /** Three yin/yang bits ordered from line 1 (bottom) to line 3 (top). */
  readonly lineBitsBottomToTop: string;
}

export interface IChing64Input {
  readonly drawDate: string;
  readonly specialPrize: string;
  readonly firstPrize: string;
}

export interface IChing64Hexagram {
  /** Six bits ordered from line 1 (bottom) to line 6 (top). */
  readonly lineBitsBottomToTop: string;
  /** Numeric value of the six-character bit string, not King Wen numbering. */
  readonly binaryIndex: number;
  /** One-based display ordinal in this module's binary ordering, not King Wen numbering. */
  readonly binaryOrder: number;
  readonly upperTrigram: IChingTrigram;
  readonly lowerTrigram: IChingTrigram;
}

export interface IChing64ReadyResult {
  readonly status: "ready";
  readonly convention: "fuxi-binary-reference-v1";
  readonly input: IChing64Input;
  readonly dateComponentSum: number;
  readonly upperTrigramNumber: IChingTrigramNumber;
  readonly lowerTrigramNumber: IChingTrigramNumber;
  readonly movingLine: 1 | 2 | 3 | 4 | 5 | 6;
  readonly primary: IChing64Hexagram;
  readonly changed: IChing64Hexagram;
}

export type IChing64Derivation =
  | IChing64ReadyResult
  | {
      readonly status: "blocked";
      readonly reason: string;
    };

/**
 * Shao Yong / Earlier-Heaven numbering:
 * 1 Qian, 2 Dui, 3 Li, 4 Zhen, 5 Xun, 6 Kan, 7 Gen, 8 Kun.
 * Yin = 0 and yang = 1. Each trigram bit string is read bottom-to-top.
 */
export const I_CHING_TRIGRAMS: readonly IChingTrigram[] = [
  {
    number: 1,
    name: "Càn",
    chineseName: "乾",
    symbol: "☰",
    lineBitsBottomToTop: "111",
  },
  {
    number: 2,
    name: "Đoài",
    chineseName: "兌",
    symbol: "☱",
    lineBitsBottomToTop: "110",
  },
  {
    number: 3,
    name: "Ly",
    chineseName: "離",
    symbol: "☲",
    lineBitsBottomToTop: "101",
  },
  {
    number: 4,
    name: "Chấn",
    chineseName: "震",
    symbol: "☳",
    lineBitsBottomToTop: "100",
  },
  {
    number: 5,
    name: "Tốn",
    chineseName: "巽",
    symbol: "☴",
    lineBitsBottomToTop: "011",
  },
  {
    number: 6,
    name: "Khảm",
    chineseName: "坎",
    symbol: "☵",
    lineBitsBottomToTop: "010",
  },
  {
    number: 7,
    name: "Cấn",
    chineseName: "艮",
    symbol: "☶",
    lineBitsBottomToTop: "001",
  },
  {
    number: 8,
    name: "Khôn",
    chineseName: "坤",
    symbol: "☷",
    lineBitsBottomToTop: "000",
  },
] as const;

const TRIGRAM_BY_NUMBER = new Map(
  I_CHING_TRIGRAMS.map((trigram) => [trigram.number, trigram]),
);
const TRIGRAM_BY_BITS = new Map(
  I_CHING_TRIGRAMS.map((trigram) => [trigram.lineBitsBottomToTop, trigram]),
);

/**
 * Returns a Euclidean one-based cycle index.
 * A zero remainder maps to the final member of the cycle (8 for Bát quái,
 * 6 for hào động), rather than to zero.
 */
export function oneBasedModulo(value: number, modulus: number): number {
  if (!Number.isSafeInteger(value)) {
    throw new RangeError("Modulo input must be a safe integer.");
  }
  if (!Number.isSafeInteger(modulus) || modulus <= 0) {
    throw new RangeError("Modulo must be a positive safe integer.");
  }

  const remainder = ((value % modulus) + modulus) % modulus;
  return remainder === 0 ? modulus : remainder;
}

function parseGregorianDate(value: string): {
  readonly year: number;
  readonly month: number;
  readonly day: number;
} | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (year < 1 || month < 1 || month > 12 || day < 1) return null;

  const leapYear = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const daysByMonth = [
    31,
    leapYear ? 29 : 28,
    31,
    30,
    31,
    30,
    31,
    31,
    30,
    31,
    30,
    31,
  ];
  const daysInMonth = daysByMonth[month - 1];
  if (daysInMonth === undefined || day > daysInMonth) return null;

  return { year, month, day };
}

function hexagramFromBits(lineBitsBottomToTop: string): IChing64Hexagram {
  const lowerBits = lineBitsBottomToTop.slice(0, 3);
  const upperBits = lineBitsBottomToTop.slice(3, 6);
  const lowerTrigram = TRIGRAM_BY_BITS.get(lowerBits);
  const upperTrigram = TRIGRAM_BY_BITS.get(upperBits);

  if (!lowerTrigram || !upperTrigram) {
    throw new Error("Invalid six-line I-Ching bit pattern.");
  }

  const binaryIndex = Number.parseInt(lineBitsBottomToTop, 2);
  return {
    lineBitsBottomToTop,
    binaryIndex,
    binaryOrder: binaryIndex + 1,
    upperTrigram,
    lowerTrigram,
  };
}

/**
 * Internal deterministic reference convention (Gregorian date, full five-digit
 * DB and G1 values):
 * upper = mod1(year + month + day + DB, 8)
 * lower = mod1(year + month + day + G1, 8)
 * moving line = mod1(year + month + day + DB + G1, 6)
 *
 * This is a transparent MysticOS reference mapping, not a claim that the
 * arithmetic is a canonical or traditional I-Ching casting procedure.
 */
export function deriveIChing64Hexagram(
  input: IChing64Input,
): IChing64Derivation {
  if (!input || typeof input.drawDate !== "string") {
    return { status: "blocked", reason: "Ngày quay không hợp lệ." };
  }

  const dateParts = parseGregorianDate(input.drawDate);
  if (!dateParts) {
    return {
      status: "blocked",
      reason: "Ngày quay phải là ngày Gregorian hợp lệ theo YYYY-MM-DD.",
    };
  }
  if (
    typeof input.specialPrize !== "string" ||
    !/^\d{5}$/.test(input.specialPrize)
  ) {
    return {
      status: "blocked",
      reason: "Giải Đặc Biệt phải là chuỗi đủ năm chữ số.",
    };
  }
  if (
    typeof input.firstPrize !== "string" ||
    !/^\d{5}$/.test(input.firstPrize)
  ) {
    return {
      status: "blocked",
      reason: "Giải Nhất phải là chuỗi đủ năm chữ số.",
    };
  }

  const specialPrizeNumber = Number(input.specialPrize);
  const firstPrizeNumber = Number(input.firstPrize);
  const dateComponentSum = dateParts.year + dateParts.month + dateParts.day;
  const upperTrigramNumber = oneBasedModulo(
    dateComponentSum + specialPrizeNumber,
    8,
  ) as IChingTrigramNumber;
  const lowerTrigramNumber = oneBasedModulo(
    dateComponentSum + firstPrizeNumber,
    8,
  ) as IChingTrigramNumber;
  const movingLine = oneBasedModulo(
    dateComponentSum + specialPrizeNumber + firstPrizeNumber,
    6,
  ) as 1 | 2 | 3 | 4 | 5 | 6;

  const upperTrigram = TRIGRAM_BY_NUMBER.get(upperTrigramNumber);
  const lowerTrigram = TRIGRAM_BY_NUMBER.get(lowerTrigramNumber);
  if (!upperTrigram || !lowerTrigram) {
    return {
      status: "blocked",
      reason: "Không ánh xạ được Bát quái từ chỉ số modulo.",
    };
  }

  // The six-bit string is ordered line 1 (bottom) through line 6 (top).
  const primaryBits =
    lowerTrigram.lineBitsBottomToTop + upperTrigram.lineBitsBottomToTop;
  const primary = hexagramFromBits(primaryBits);
  const changedBits = primaryBits.split("");
  const movingBitIndex = movingLine - 1;
  changedBits[movingBitIndex] = changedBits[movingBitIndex] === "1" ? "0" : "1";
  const changed = hexagramFromBits(changedBits.join(""));

  return {
    status: "ready",
    convention: "fuxi-binary-reference-v1",
    input: {
      drawDate: input.drawDate,
      specialPrize: input.specialPrize,
      firstPrize: input.firstPrize,
    },
    dateComponentSum,
    upperTrigramNumber,
    lowerTrigramNumber,
    movingLine,
    primary,
    changed,
  };
}

/**
 * Adapts only a structurally valid LIVE XoSoVN snapshot. This engine does not
 * read Uniform Reference outputs or P3 mathematical measurement records.
 */
export function deriveIChing64FromXSMBLive(
  source: XSMBLiveResponse,
): IChing64Derivation {
  if (source.sourceMode !== "LIVE" || !source.snapshot) {
    return {
      status: "blocked",
      reason: "Chỉ cho phép nguồn XSMB LIVE; LOCAL/DEMO không được sử dụng.",
    };
  }

  const snapshot = source.snapshot;
  if (
    snapshot.schemaVersion !== 1 ||
    snapshot.source !== "LIVE" ||
    snapshot.provider !== "XoSoVN" ||
    snapshot.resultCount !== 27 ||
    !/^sha256:[a-f0-9]{64}$/.test(snapshot.contentHash)
  ) {
    return {
      status: "blocked",
      reason: "Snapshot không đạt contract LIVE XSMB 27 kết quả.",
    };
  }

  let sourceUrl: URL;
  try {
    sourceUrl = new URL(snapshot.sourceUrl);
  } catch {
    return { status: "blocked", reason: "sourceUrl snapshot không hợp lệ." };
  }
  if (
    sourceUrl.protocol !== "https:" ||
    sourceUrl.hostname !== "api.xosovnm.net"
  ) {
    return {
      status: "blocked",
      reason: "Nguồn snapshot không phải API Xổ Số VN đã khai báo.",
    };
  }

  const results: unknown = snapshot.results;
  if (
    results === null ||
    typeof results !== "object" ||
    Array.isArray(results)
  ) {
    return { status: "blocked", reason: "Thiếu dữ liệu giải ĐB/G1." };
  }
  const resultRecord = results as Record<string, unknown>;
  const specialPrize = resultRecord.db;
  const firstPrize = resultRecord.g1;
  if (
    !Array.isArray(specialPrize) ||
    specialPrize.length !== 1 ||
    !Array.isArray(firstPrize) ||
    firstPrize.length !== 1 ||
    typeof specialPrize[0] !== "string" ||
    typeof firstPrize[0] !== "string"
  ) {
    return {
      status: "blocked",
      reason: "Cần đúng một kết quả năm chữ số cho cả giải ĐB và giải G1.",
    };
  }

  return deriveIChing64Hexagram({
    drawDate: snapshot.drawDate,
    specialPrize: specialPrize[0],
    firstPrize: firstPrize[0],
  });
}

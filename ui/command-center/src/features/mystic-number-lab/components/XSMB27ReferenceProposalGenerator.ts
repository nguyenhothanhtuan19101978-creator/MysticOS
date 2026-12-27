import type {
  XSMBLiveResponse,
  XSMBLiveSnapshot,
} from "./MysticNumberLabLiveResultsPanel";

const GENERATOR_ID = "xsmb-uniform-reference-v1" as const;
const GENERATOR_VERSION = "1.0.0" as const;
const MAX_SNAPSHOT_AGE_MS = 26 * 60 * 60 * 1000;
const FUTURE_CLOCK_TOLERANCE_MS = 5 * 60 * 1000;

const EXPECTED_TIER_COUNTS = {
  db: 1,
  g1: 1,
  g2: 2,
  g3: 6,
  g4: 4,
  g5: 6,
  g6: 3,
  g7: 4,
} as const;

export interface XSMB27ReferenceProposals {
  readonly schemaVersion: 1;
  readonly generatorId: typeof GENERATOR_ID;
  readonly generatorVersion: typeof GENERATOR_VERSION;
  readonly prng: "xorshift32";
  readonly seed: string;
  readonly source: {
    readonly provider: "XoSoVN";
    readonly drawDate: string;
    readonly fetchedAt: string;
    readonly contentHash: string;
  };
  readonly values: {
    readonly de: string;
    readonly threeCang: string;
    readonly bachThu: string;
    readonly songThu: readonly [string, string];
  };
  readonly limitations: readonly string[];
}

export type XSMB27ProposalGeneration =
  | {
      readonly status: "ready";
      readonly proposals: XSMB27ReferenceProposals;
    }
  | {
      readonly status: "blocked";
      readonly reason: string;
    };

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function vietnamDate(now: Date): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Ho_Chi_Minh",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

function validateSnapshot(
  source: XSMBLiveResponse,
  now: Date,
): { readonly snapshot: XSMBLiveSnapshot } | { readonly reason: string } {
  if (source.sourceMode !== "LIVE" || !source.snapshot) {
    return {
      reason:
        "Đang chờ snapshot LIVE từ Xổ Số VN; dữ liệu LOCAL/DEMO không được dùng để sinh số.",
    };
  }

  const snapshot: unknown = source.snapshot;
  if (
    !isRecord(snapshot) ||
    snapshot.schemaVersion !== 1 ||
    snapshot.source !== "LIVE" ||
    snapshot.provider !== "XoSoVN" ||
    snapshot.resultCount !== 27 ||
    typeof snapshot.sourceUrl !== "string" ||
    typeof snapshot.drawDate !== "string" ||
    typeof snapshot.fetchedAt !== "string" ||
    typeof snapshot.contentHash !== "string" ||
    !/^sha256:[a-f0-9]{64}$/.test(snapshot.contentHash) ||
    !isRecord(snapshot.results)
  ) {
    return {
      reason:
        "Snapshot LIVE không đạt hợp đồng schema/provenance XSMB 27 kết quả.",
    };
  }

  try {
    const sourceUrl = new URL(snapshot.sourceUrl);
    if (
      sourceUrl.protocol !== "https:" ||
      sourceUrl.hostname !== "api.xosovnm.net"
    ) {
      return {
        reason: "Snapshot không đến từ endpoint Xổ Số VN đã khai báo.",
      };
    }
  } catch {
    return { reason: "sourceUrl của snapshot không hợp lệ." };
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(snapshot.drawDate)) {
    return { reason: "Ngày quay trong snapshot không đúng định dạng ISO." };
  }
  if (snapshot.drawDate !== vietnamDate(now)) {
    return {
      reason:
        "Snapshot không thuộc ngày Việt Nam hiện tại; chưa sinh số từ dữ liệu cũ.",
    };
  }

  const fetchedAt = Date.parse(snapshot.fetchedAt);
  const age = now.getTime() - fetchedAt;
  if (
    !Number.isFinite(fetchedAt) ||
    age > MAX_SNAPSHOT_AGE_MS ||
    age < -FUTURE_CLOCK_TOLERANCE_MS
  ) {
    return {
      reason: "Snapshot LIVE đã cũ hoặc có timestamp nằm ngoài giới hạn.",
    };
  }

  let resultCount = 0;
  for (const [tier, expectedCount] of Object.entries(EXPECTED_TIER_COUNTS)) {
    const values = snapshot.results[tier];
    if (
      !Array.isArray(values) ||
      values.length !== expectedCount ||
      values.some(
        (value) => typeof value !== "string" || !/^\d{5}$/.test(value),
      )
    ) {
      return {
        reason:
          "Snapshot LIVE sai cấu trúc tại tier " +
          tier +
          "; không sinh số từ dữ liệu thiếu hoặc sai định dạng.",
      };
    }
    resultCount += values.length;
  }

  const g8 = snapshot.results.g8;
  if (
    g8 !== undefined &&
    g8 !== null &&
    !(Array.isArray(g8) && g8.length === 0) &&
    g8 !== ""
  ) {
    return {
      reason: "Snapshot có tier g8 ngoài schema XSMB đã khai báo.",
    };
  }

  if (resultCount !== 27) {
    return { reason: "Snapshot không có đủ đúng 27 kết quả XSMB." };
  }

  return { snapshot: snapshot as unknown as XSMBLiveSnapshot };
}

function fnv1a32(value: string): number {
  let hash = 0x811c9dc5;
  for (let index = 0; index < value.length; index += 1) {
    hash = Math.imul(hash ^ value.charCodeAt(index), 0x01000193) >>> 0;
  }
  return hash === 0 ? 0x6d2b79f5 : hash;
}

function createXorShift32(seed: number): () => number {
  let state = seed === 0 ? 0x6d2b79f5 : seed >>> 0;
  return () => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    return state >>> 0;
  };
}

function randomInt(
  nextUint32: () => number,
  upperExclusive: number,
): number {
  const range = 0x1_0000_0000;
  const limit = Math.floor(range / upperExclusive) * upperExclusive;
  let value = nextUint32();
  while (value >= limit) value = nextUint32();
  return value % upperExclusive;
}

function createTargetStream(
  sourceHash: string,
  drawDate: string,
  targetId: string,
): { readonly nextUint32: () => number; readonly seed: number } {
  const seed = fnv1a32(
    [GENERATOR_ID, GENERATOR_VERSION, sourceHash, drawDate, targetId].join("|"),
  );
  return { nextUint32: createXorShift32(seed), seed };
}

function formatDigits(value: number, width: number): string {
  return String(value).padStart(width, "0");
}

export function generateXSMB27ReferenceProposals(
  source: XSMBLiveResponse,
  now = new Date(),
): XSMB27ProposalGeneration {
  const validated = validateSnapshot(source, now);
  if ("reason" in validated) {
    return { status: "blocked", reason: validated.reason };
  }

  const snapshot = validated.snapshot;
  const seedMaterial = snapshot.contentHash + "|" + snapshot.drawDate;
  const deStream = createTargetStream(
    seedMaterial,
    snapshot.drawDate,
    "de-2-digit",
  );
  const threeCangStream = createTargetStream(
    seedMaterial,
    snapshot.drawDate,
    "three-cang-3-digit",
  );
  const bachThuStream = createTargetStream(
    seedMaterial,
    snapshot.drawDate,
    "bach-thu-2-digit",
  );
  const songThuStream = createTargetStream(
    seedMaterial,
    snapshot.drawDate,
    "song-thu-two-distinct-2-digit",
  );

  const songThuFirst = randomInt(songThuStream.nextUint32, 100);
  const songThuSecondIndex = randomInt(songThuStream.nextUint32, 99);
  const songThuSecond =
    songThuSecondIndex >= songThuFirst
      ? songThuSecondIndex + 1
      : songThuSecondIndex;
  const songThuValues = [songThuFirst, songThuSecond].sort((a, b) => a - b);

  const seed = fnv1a32(
    [
      deStream.seed,
      threeCangStream.seed,
      bachThuStream.seed,
      songThuStream.seed,
    ].join("|"),
  );

  return {
    status: "ready",
    proposals: {
      schemaVersion: 1,
      generatorId: GENERATOR_ID,
      generatorVersion: GENERATOR_VERSION,
      prng: "xorshift32",
      seed: "fnv1a32:" + seed.toString(16).padStart(8, "0"),
      source: {
        provider: "XoSoVN",
        drawDate: snapshot.drawDate,
        fetchedAt: snapshot.fetchedAt,
        contentHash: snapshot.contentHash,
      },
      values: {
        de: formatDigits(randomInt(deStream.nextUint32, 100), 2),
        threeCang: formatDigits(
          randomInt(threeCangStream.nextUint32, 1000),
          3,
        ),
        bachThu: formatDigits(
          randomInt(bachThuStream.nextUint32, 100),
          2,
        ),
        songThu: [
          formatDigits(songThuValues[0]!, 2),
          formatDigits(songThuValues[1]!, 2),
        ],
      },
      limitations: [
        "Đây là mẫu tham chiếu giả ngẫu nhiên, không phải dự báo hay xác suất trúng.",
        "Seed chỉ ràng buộc đầu ra với fingerprint snapshot; kết quả xổ số lịch sử không được dùng để xếp hạng ứng viên.",
        "Không sử dụng CSI, TIR, MSSA, HMM, entropy hoặc đồ thị đồng xuất hiện để sinh số.",
        "Không có đánh giá walk-forward hoặc bằng chứng về lợi thế dự báo trong phiên bản này.",
      ],
    },
  };
}

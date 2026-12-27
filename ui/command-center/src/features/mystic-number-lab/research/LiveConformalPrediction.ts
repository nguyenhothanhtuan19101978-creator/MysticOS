import {
  calibrateConformalPredictor,
  createConformalPredictionSet,
  type ConformalCandidate,
  type ConformalExchangeability,
} from "./ConformalPrediction";
import type { XSMBLiveResponse } from "../components/XSMBLiveDataContract";
import { deriveIChing64FromXSMBLive } from "../components/IChing64HexagramEngine";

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

export interface LiveConformalPredictionSetInput {
  readonly source: XSMBLiveResponse | null | undefined;
  readonly evaluationId: string;
  readonly version: string;
  /** Requested marginal set coverage level, for example 0.8 or 0.9. */
  readonly confidenceLevel: number;
  readonly calibrationScores: readonly number[] | null | undefined;
  readonly candidates: readonly ConformalCandidate[] | null | undefined;
  /** Defaults to not-assumed because lottery observations are time ordered. */
  readonly exchangeability?: ConformalExchangeability;
}

export type LiveConformalPredictionSetResult =
  | {
      readonly status: "ready";
      readonly confidenceLevel: number;
      readonly calibration: ReturnType<typeof calibrateConformalPredictor>;
      readonly predictionSet: ReturnType<typeof createConformalPredictionSet>;
      readonly source: {
        readonly provider: "XoSoVN";
        readonly drawDate: string;
        readonly fetchedAt: string;
        readonly contentHash: string;
      };
      readonly limitations: readonly string[];
    }
  | {
      readonly status: "blocked";
      readonly reason: string;
    };

function validateLiveSource(
  source: XSMBLiveResponse | null | undefined,
): string | null {
  if (!source || source.sourceMode !== "LIVE" || !source.snapshot) {
    return "Chỉ chấp nhận snapshot XSMB LIVE; LOCAL/DEMO hoặc thiếu snapshot bị chặn.";
  }

  const snapshot = source.snapshot;
  const derivation = deriveIChing64FromXSMBLive(source);

  if (derivation.status !== "ready") {
    return "Snapshot LIVE không hợp lệ: " + derivation.reason;
  }

  if (
    typeof snapshot.fetchedAt !== "string" ||
    !Number.isFinite(Date.parse(snapshot.fetchedAt))
  ) {
    return "Snapshot LIVE thiếu fetchedAt hợp lệ.";
  }

  let count = 0;
  for (const [tier, expectedCount] of Object.entries(EXPECTED_TIER_COUNTS)) {
    const values: unknown =
      snapshot.results[tier as keyof typeof snapshot.results];

    if (
      !Array.isArray(values) ||
      values.length !== expectedCount ||
      values.some(
        (value) => typeof value !== "string" || !/^\d{5}$/.test(value),
      )
    ) {
      return "Snapshot LIVE thiếu hoặc sai cấu trúc tại tier " + tier + ".";
    }

    count += values.length;
  }

  if (count !== 27 || snapshot.resultCount !== 27) {
    return "Snapshot LIVE phải có đúng 27 kết quả.";
  }

  return null;
}

/**
 * LIVE-gated split-conformal classification set.
 * This adapter is research-only and is not connected to release forecasting.
 */
export function createLiveConformalPredictionSet(
  input: LiveConformalPredictionSetInput,
): LiveConformalPredictionSetResult {
  if (
    !input ||
    typeof input !== "object" ||
    !Number.isFinite(input.confidenceLevel) ||
    input.confidenceLevel <= 0 ||
    input.confidenceLevel >= 1
  ) {
    return {
      status: "blocked",
      reason: "confidenceLevel phải nằm строго trong khoảng (0, 1).",
    };
  }

  const sourceError = validateLiveSource(input.source);
  if (sourceError) {
    return { status: "blocked", reason: sourceError };
  }

  if (
    !Array.isArray(input.calibrationScores) ||
    input.calibrationScores.length === 0
  ) {
    return {
      status: "blocked",
      reason: "Thiếu calibration scores; không tạo prediction set.",
    };
  }

  if (!Array.isArray(input.candidates) || input.candidates.length === 0) {
    return {
      status: "blocked",
      reason: "Thiếu candidate scores; không tạo prediction set.",
    };
  }

  const source = input.source;
  if (!source?.snapshot) {
    return {
      status: "blocked",
      reason: "Snapshot LIVE không còn khả dụng.",
    };
  }

  const calibration = calibrateConformalPredictor({
    evaluationId: input.evaluationId,
    version: input.version,
    alpha: 1 - input.confidenceLevel,
    calibrationScores: input.calibrationScores,
    exchangeability: input.exchangeability ?? "not-assumed",
  });

  const predictionSet = createConformalPredictionSet({
    calibration,
    candidates: input.candidates,
  });

  return {
    status: "ready",
    confidenceLevel: input.confidenceLevel,
    calibration,
    predictionSet,
    source: {
      provider: source.snapshot.provider,
      drawDate: source.snapshot.drawDate,
      fetchedAt: source.snapshot.fetchedAt,
      contentHash: source.snapshot.contentHash,
    },
    limitations: [
      "Coverage chỉ có ý nghĩa marginal dưới giả định exchangeability; mặc định module không giả định exchangeability.",
      "Calibration không chứng minh phân phối ổn định theo thời gian hoặc lợi thế dự báo.",
      "Khi finite-sample quantile chưa đủ resolution, prediction set giữ toàn bộ candidates theo quy tắc bảo thủ.",
      "Module nghiên cứu P3/P4 độc lập; không tham gia bộ phát hành dự báo.",
    ],
  };
}

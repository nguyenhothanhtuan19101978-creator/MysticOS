/**
 * Multi-channel Singular Spectrum Analysis over the categorical alphabet 00..99.
 * Each observation is represented by a 100-dimensional one-hot vector. No
 * ordinal/numeric interpretation is assigned to the two-character symbols.
 *
 * P3 output is descriptive reconstruction only. This module does not forecast.
 */
export const MSSA_METHOD_ID = "multi-channel-singular-spectrum-analysis";
export const MSSA_METHOD_VERSION = "1.0.0";
export const MSSA_ALPHABET = Object.freeze(
  Array.from({ length: 100 }, (_, index) => String(index).padStart(2, "0")),
);

export interface MSSAConfiguration {
  readonly windowLength?: number;
  readonly maximumComponents?: number;
  readonly retainedEnergy?: number;
}

export interface MSSAResult {
  readonly methodId: typeof MSSA_METHOD_ID;
  readonly methodVersion: typeof MSSA_METHOD_VERSION;
  readonly observationCount: number;
  readonly channelCount: 100;
  readonly windowLength: number;
  readonly trajectoryColumnCount: number;
  readonly componentCount: number;
  readonly eigenvalues: readonly number[];
  readonly explainedEnergy: readonly number[];
  readonly retainedEnergy: number;
  /** Reconstructed one-hot channel values; time-major, then alphabet index. */
  readonly reconstruction: readonly (readonly number[])[];
  readonly limitations: readonly string[];
}

function validate(values: readonly string[]): void {
  if (!Array.isArray(values) || values.length < 8) {
    throw new Error("MSSA requires at least 8 categorical observations.");
  }
  if (values.some((value) => !MSSA_ALPHABET.includes(value))) {
    throw new Error(
      "MSSA observations must be exact two-character tokens in 00..99.",
    );
  }
}

function leadingEigenPairs(
  source: readonly (readonly number[])[],
  maximumComponents: number,
): { values: number[]; vectors: number[][] } {
  const size = source.length;
  const residual = source.map((row) => [...row]);
  const values: number[] = [];
  const eigenvectors: number[][] = [];
  for (let component = 0; component < maximumComponents; component += 1) {
    let vector = Array.from(
      { length: size },
      (_, index) =>
        Math.sin((index + 1) * (component + 1) * 0.61803398875) +
        Math.cos((index + 1) * (component + 2) * 0.41421356237),
    );
    for (const previous of eigenvectors) {
      const projection = vector.reduce(
        (sum, value, index) => sum + value * previous[index]!,
        0,
      );
      vector = vector.map(
        (value, index) => value - projection * previous[index]!,
      );
    }
    let norm = Math.sqrt(vector.reduce((sum, value) => sum + value * value, 0));
    if (norm <= 1e-14) break;
    vector = vector.map((value) => value / norm);
    for (let iteration = 0; iteration < 256; iteration += 1) {
      const next = residual.map((row) =>
        row.reduce((sum, value, index) => sum + value * vector[index]!, 0),
      );
      for (const previous of eigenvectors) {
        const projection = next.reduce(
          (sum, value, index) => sum + value * previous[index]!,
          0,
        );
        for (let index = 0; index < size; index += 1)
          next[index] = next[index]! - projection * previous[index]!;
      }
      norm = Math.sqrt(next.reduce((sum, value) => sum + value * value, 0));
      if (!Number.isFinite(norm) || norm <= 1e-14) break;
      const normalized = next.map((value) => value / norm);
      const alignment = Math.abs(
        normalized.reduce(
          (sum, value, index) => sum + value * vector[index]!,
          0,
        ),
      );
      vector = normalized;
      if (1 - alignment <= 1e-12) break;
    }
    const product = residual.map((row) =>
      row.reduce((sum, value, index) => sum + value * vector[index]!, 0),
    );
    const eigenvalue = vector.reduce(
      (sum, value, index) => sum + value * product[index]!,
      0,
    );
    if (!Number.isFinite(eigenvalue) || eigenvalue <= 1e-12) break;
    values.push(eigenvalue);
    eigenvectors.push(vector);
    for (let row = 0; row < size; row += 1) {
      for (let column = 0; column < size; column += 1) {
        residual[row]![column] =
          residual[row]![column]! - eigenvalue * vector[row]! * vector[column]!;
      }
    }
  }
  return {
    values,
    vectors: Array.from({ length: size }, (_, row) =>
      eigenvectors.map((vector) => vector[row]!),
    ),
  };
}

/**
 * Performs MSSA with deterministic eigensolver and diagonal averaging.
 * Default L=floor(N/2), retain up to 8 components or 80% of trajectory energy.
 */
export function calculateMultiChannelSSA(
  values: readonly string[],
  configuration: MSSAConfiguration = {},
): MSSAResult {
  validate(values);
  const count = values.length;
  if (count > 256)
    throw new Error(
      "MSSA currently limits one P3 sequence to 256 observations for bounded deterministic computation.",
    );
  const windowLength = configuration.windowLength ?? Math.floor(count / 2);
  const maximumComponents = configuration.maximumComponents ?? 8;
  const retainedEnergyTarget = configuration.retainedEnergy ?? 0.8;
  if (
    !Number.isSafeInteger(windowLength) ||
    windowLength < 2 ||
    windowLength > Math.floor(count / 2)
  ) {
    throw new Error("MSSA windowLength must be an integer in [2, floor(N/2)].");
  }
  if (
    !Number.isSafeInteger(maximumComponents) ||
    maximumComponents < 1 ||
    maximumComponents > 32
  ) {
    throw new Error("MSSA maximumComponents must be an integer in [1, 32].");
  }
  if (
    !Number.isFinite(retainedEnergyTarget) ||
    retainedEnergyTarget <= 0 ||
    retainedEnergyTarget > 1
  ) {
    throw new Error("MSSA retainedEnergy must be in (0, 1].");
  }

  const columns = count - windowLength + 1;
  const rows = 100 * windowLength;
  const trajectory = Array.from(
    { length: rows },
    () => new Float64Array(columns),
  );
  values.forEach((symbol, time) => {
    const channel = Number(symbol);
    for (let lag = 0; lag < windowLength; lag += 1) {
      const column = time - lag;
      if (column >= 0 && column < columns) {
        trajectory[channel * windowLength + lag]![column] = 1;
      }
    }
  });

  const gram = Array.from({ length: columns }, () =>
    Array.from({ length: columns }, () => 0),
  );
  for (let row = 0; row < rows; row += 1) {
    const vector = trajectory[row]!;
    for (let left = 0; left < columns; left += 1) {
      const leftValue = vector[left]!;
      if (leftValue === 0) continue;
      for (let right = left; right < columns; right += 1) {
        gram[left]![right] = gram[left]![right]! + leftValue * vector[right]!;
      }
    }
  }
  for (let left = 0; left < columns; left += 1) {
    for (let right = left + 1; right < columns; right += 1) {
      gram[right]![left] = gram[left]![right]!;
    }
  }

  const decomposition = leadingEigenPairs(gram, maximumComponents);
  const totalEnergy = decomposition.values.reduce(
    (sum, value) => sum + value,
    0,
  );
  if (!Number.isFinite(totalEnergy) || totalEnergy <= 0) {
    throw new Error("MSSA trajectory matrix has no finite positive energy.");
  }
  const explainedEnergy = decomposition.values.map(
    (value) => value / totalEnergy,
  );
  let componentCount = 0;
  let retainedEnergy = 0;
  while (
    componentCount < decomposition.values.length &&
    componentCount < maximumComponents &&
    (componentCount === 0 || retainedEnergy < retainedEnergyTarget)
  ) {
    retainedEnergy += explainedEnergy[componentCount]!;
    componentCount += 1;
  }

  const reconstructed = Array.from({ length: count }, () =>
    Array.from({ length: 100 }, () => 0),
  );
  const diagonalCounts = Array.from({ length: count }, () => 0);
  for (let component = 0; component < componentCount; component += 1) {
    const eigenvalue = decomposition.values[component]!;
    if (eigenvalue <= 1e-12) continue;
    const rightVector = decomposition.vectors.map((row) => row[component]!);
    for (let channel = 0; channel < 100; channel += 1) {
      for (let lag = 0; lag < windowLength; lag += 1) {
        const rowIndex = channel * windowLength + lag;
        let coefficient = 0;
        for (let column = 0; column < columns; column += 1) {
          coefficient += trajectory[rowIndex]![column]! * rightVector[column]!;
        }
        for (let column = 0; column < columns; column += 1) {
          const time = column + lag;
          reconstructed[time]![channel] =
            reconstructed[time]![channel]! + coefficient * rightVector[column]!;
        }
      }
    }
  }
  for (let time = 0; time < count; time += 1) {
    diagonalCounts[time] = Math.min(time + 1, windowLength, count - time);
    for (let channel = 0; channel < 100; channel += 1) {
      reconstructed[time]![channel] /= diagonalCounts[time]!;
    }
  }

  return {
    methodId: MSSA_METHOD_ID,
    methodVersion: MSSA_METHOD_VERSION,
    observationCount: count,
    channelCount: 100,
    windowLength,
    trajectoryColumnCount: columns,
    componentCount,
    eigenvalues: decomposition.values.slice(0, componentCount),
    explainedEnergy: explainedEnergy.slice(0, componentCount),
    retainedEnergy,
    reconstruction: reconstructed,
    limitations: [
      "MSSA is descriptive reconstruction only; it does not produce a forecast or probability distribution.",
      "The 00..99 alphabet is represented as 100 one-hot channels; no ordinal distance is assumed.",
      "The default component policy retains up to 8 leading components or 80% of trajectory energy; this policy is not forecast-calibrated.",
      "A dedicated MSSA walk-forward evaluation and null-model specification have not been approved or executed.",
      "The deterministic iterative eigensolver is capped at 256 observations per sequence and retains at most the configured leading components.",
    ],
  };
}

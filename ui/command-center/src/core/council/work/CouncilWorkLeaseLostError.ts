export class CouncilWorkLeaseLostError extends Error {
  constructor(message = "Council work lease is no longer owned by this worker") {
    super(message);
    this.name = "CouncilWorkLeaseLostError";
  }
}

export function isCouncilWorkLeaseLostError(error: unknown): error is CouncilWorkLeaseLostError {
  return error instanceof CouncilWorkLeaseLostError ||
    (error instanceof Error && error.name === "CouncilWorkLeaseLostError");
}

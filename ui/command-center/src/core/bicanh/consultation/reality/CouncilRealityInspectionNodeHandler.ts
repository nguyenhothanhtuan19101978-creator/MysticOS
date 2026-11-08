import type {
  IncomingMessage,
} from "node:http";

import type {
  BrowserRealityProofArtifact,
} from "../../evidence/artifact/BrowserRealityProofArtifactContract.js";

import {
  CouncilRealityInspectionIdempotencyError,
} from "./CouncilRealityInspectionFileIdempotencyStore.js";
import type {
  CouncilRealityInspectionIdempotencyStore,
} from "./CouncilRealityInspectionFileIdempotencyStore.js";

interface CouncilRealityInspectionHttpResponse {
  statusCode: number;
  setHeader(name: string, value: string): void;
  end(value: string): void;
}

export interface CouncilRealityInspectionArtifactProducer {
  produce(operationId?: string): Promise<BrowserRealityProofArtifact>;
}

export class CouncilRealityInspectionNodeHandler {
  private readonly producer:
    CouncilRealityInspectionArtifactProducer;
  private readonly idempotencyStore?: CouncilRealityInspectionIdempotencyStore;

  constructor(
    producer: CouncilRealityInspectionArtifactProducer,
    options: { idempotencyStore?: CouncilRealityInspectionIdempotencyStore } = {},
  ) {
    this.producer = producer;
    this.idempotencyStore = options.idempotencyStore;
  }

  async handle(operationId?: string):
    Promise<BrowserRealityProofArtifact> {
    console.log(
      "=== REALITY NODE HANDLER HANDLE START ===",
    );

    const artifact =
      await this.producer.produce(operationId);

    console.log(
      "=== REALITY NODE HANDLER HANDLE COMPLETE ===",
      {
        valid: artifact.valid,
        url: artifact.url,
      },
    );

    return artifact;
  }

  async handleHttp(
    req: Pick<IncomingMessage, "method"> & { headers?: IncomingMessage["headers"] },
    res: CouncilRealityInspectionHttpResponse,
  ): Promise<void> {
    console.log(
      "=== REALITY NODE HANDLER HTTP START ===",
      {
        method: req.method,
      },
    );

    if (req.method !== "POST") {
      console.log(
        "=== REALITY NODE HANDLER METHOD REJECTED ===",
        {
          method: req.method,
        },
      );

      res.statusCode = 405;
      res.setHeader(
        "Content-Type",
        "application/json",
      );
      res.end(
        JSON.stringify({
          error: "Method Not Allowed",
        }),
      );
      return;
    }

    const operationHeader = req.headers?.["x-council-operation-id"];
    const operationId = Array.isArray(operationHeader) ? undefined : operationHeader;
    if (operationHeader !== undefined && (
      typeof operationId !== "string" || !/^[a-f0-9]{64}$/.test(operationId)
    )) {
      res.statusCode = 400;
      res.setHeader("Content-Type", "application/json");
      res.end(JSON.stringify({ error: "Invalid Council operation identity" }));
      return;
    }

    try {
      console.log(
        "=== REALITY NODE HANDLER HANDLE START ===",
        { operationId: operationId ?? null },
      );

      let artifact: BrowserRealityProofArtifact;
      let deliveryMode: "AT_LEAST_ONCE" | "DURABLE_IDEMPOTENT";
      let replayed = false;

      if (operationId) {
        if (!this.idempotencyStore) {
          throw new CouncilRealityInspectionIdempotencyError(
            "COUNCIL_REALITY_IDEMPOTENCY_STORE_UNAVAILABLE",
            "Durable Reality Inspection idempotency storage is not configured; capture was not started.",
          );
        }
        const result = await this.idempotencyStore.execute(
          operationId,
          () => this.handle(operationId),
        );
        artifact = result.artifact;
        replayed = result.replayed;
        deliveryMode = "DURABLE_IDEMPOTENT";
      } else {
        artifact = await this.handle();
        deliveryMode = "AT_LEAST_ONCE";
      }

      console.log(
        "=== REALITY NODE HANDLER HANDLE COMPLETE ===",
        {
          valid: artifact.valid,
          url: artifact.url,
          replayed,
          deliveryMode,
        },
      );

      res.statusCode = 200;
      res.setHeader(
        "Content-Type",
        "application/json",
      );
      res.setHeader("X-Council-Operation-Mode", deliveryMode);
      res.setHeader("X-Council-Operation-Replayed", String(replayed));
      if (operationId) {
        res.setHeader("X-Council-Operation-Id", operationId);
      }
      res.end(
        JSON.stringify(artifact),
      );

      console.log(
        "=== REALITY NODE HANDLER HTTP COMPLETE ===",
        {
          statusCode: 200,
        },
      );
    } catch (error) {
      console.log(
        "=== REALITY NODE HANDLER ERROR ===",
        {
          message:
            error instanceof Error
              ? error.message
              : String(error),
        },
      );

      const idempotencyError =
        error instanceof CouncilRealityInspectionIdempotencyError ? error : undefined;
      res.statusCode = idempotencyError?.code === "COUNCIL_REALITY_OPERATION_OUTCOME_UNKNOWN"
        ? 409
        : idempotencyError ? 503 : 500;
      res.setHeader("Content-Type", "application/json");
      if (operationId) {
        res.setHeader("X-Council-Operation-Id", operationId);
      }
      res.end(JSON.stringify({
        error: idempotencyError?.code ?? "COUNCIL_REALITY_INSPECTION_FAILED",
        message: error instanceof Error ? error.message : "Reality inspection failed",
        retryable: idempotencyError?.code === "COUNCIL_REALITY_OPERATION_OUTCOME_UNKNOWN",
      }));

      console.log(
        "=== REALITY NODE HANDLER HTTP COMPLETE ===",
        {
          statusCode: res.statusCode,
        },
      );
    }
  }
}
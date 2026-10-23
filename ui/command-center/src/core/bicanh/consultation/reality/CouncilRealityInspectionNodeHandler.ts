import type {
  IncomingMessage,
} from "node:http";

import type {
  BrowserRealityProofArtifact,
} from "../../evidence/artifact/BrowserRealityProofArtifactContract.js";

interface CouncilRealityInspectionHttpResponse {
  statusCode: number;
  setHeader(name: string, value: string): void;
  end(value: string): void;
}

export interface CouncilRealityInspectionArtifactProducer {
  produce(): Promise<BrowserRealityProofArtifact>;
}

export class CouncilRealityInspectionNodeHandler {
  private readonly producer:
    CouncilRealityInspectionArtifactProducer;

  constructor(
    producer:
      CouncilRealityInspectionArtifactProducer,
  ) {
    this.producer = producer;
  }

  async handle():
    Promise<BrowserRealityProofArtifact> {
    console.log(
      "=== REALITY NODE HANDLER HANDLE START ===",
    );

    const artifact =
      await this.producer.produce();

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
    req: Pick<IncomingMessage, "method">,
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

    try {
      console.log(
        "=== REALITY NODE HANDLER HANDLE START ===",
      );

      const artifact =
        await this.handle();

      console.log(
        "=== REALITY NODE HANDLER HANDLE COMPLETE ===",
        {
          valid: artifact.valid,
          url: artifact.url,
        },
      );

      res.statusCode = 200;
      res.setHeader(
        "Content-Type",
        "application/json",
      );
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

      res.statusCode = 500;
      res.setHeader(
        "Content-Type",
        "application/json",
      );
      res.end(
        JSON.stringify({
          error:
            error instanceof Error
              ? error.message
              : "Reality inspection failed",
        }),
      );

      console.log(
        "=== REALITY NODE HANDLER HTTP COMPLETE ===",
        {
          statusCode: 500,
        },
      );
    }
  }
}
export interface BicanhHostRuntimeFileRequest {

  readonly path:
    string;

}


export interface BicanhHostRuntimeEvidenceBridge {

  readFile(
    request:
      BicanhHostRuntimeFileRequest,
  ):
    Promise<{
      available: boolean;
      resource: string;
      content: string | null;
      capturedAt: string;
    }>;

}
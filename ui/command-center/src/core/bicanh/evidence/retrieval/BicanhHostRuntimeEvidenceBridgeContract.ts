export interface BicanhHostRuntimeFileRequest {

  readonly path:
    string;

}


export interface BicanhHostRuntimeEvidenceBridge {

  readFile(
    request:
      BicanhHostRuntimeFileRequest,
  ):
    string | null;

}
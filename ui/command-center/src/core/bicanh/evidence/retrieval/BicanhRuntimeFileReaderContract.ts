export interface BicanhRuntimeFileReaderRequest {
  readonly path: string;
}


export interface BicanhRuntimeFileReader {
  read(
    request: BicanhRuntimeFileReaderRequest,
  ): string | null;
}
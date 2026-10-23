export interface BicanhRuntimeFileReaderRequest {
  readonly path: string;
}


export interface BicanhRuntimeFileReader {

  read(
    request: BicanhRuntimeFileReaderRequest,
  ):
    Promise<string | null>;

}
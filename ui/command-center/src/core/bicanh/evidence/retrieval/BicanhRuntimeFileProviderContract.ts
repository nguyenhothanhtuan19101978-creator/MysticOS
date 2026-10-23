export interface BicanhRuntimeFileProviderRequest {

  readonly path:
    string;

}


export interface BicanhRuntimeFileProvider {

  provide(
    request:
      BicanhRuntimeFileProviderRequest,
  ):
    string | null;

}
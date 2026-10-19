import type {
  BicanhRuntimeFileProvider,
  BicanhRuntimeFileProviderRequest,
} from "./BicanhRuntimeFileProviderContract.js";


export class DefaultBicanhRuntimeFileProvider
  implements BicanhRuntimeFileProvider {

  provide(
    request:
      BicanhRuntimeFileProviderRequest,
  ):
    string | null {

    /*
     * Host-runtime filesystem boundary.
     *
     * Browser runtime MUST NOT read the local filesystem directly.
     *
     * Live Council file evidence currently uses:
     *
     *   BrowserCouncilBicanhEvidenceFileProvider
     *
     * through HTTP evidence resources.
     *
     * This provider remains the host-runtime extension point.
     */

    if (
      request.path === ""
    ) {
      return null;
    }

    return null;

  }

}
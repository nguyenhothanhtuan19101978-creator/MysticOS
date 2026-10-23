import type {
  DomainSynchronizationContract,
  DomainSynchronizationRequest,
  DomainSynchronizationResult,
} from "./DomainSynchronizationContract";

export class DomainSynchronizer<T = unknown>
  implements DomainSynchronizationContract<T>
{
  async synchronize(
    request: DomainSynchronizationRequest<T>
  ): Promise<DomainSynchronizationResult> {

    if (!request.domain) {
      return {
        success: false,
        domain: "",
        synchronizedRecords: 0,
        errors: [
          "Domain is required",
        ],
      };
    }

    return {
      success: true,
      domain: request.domain,
      synchronizedRecords:
        request.records.length,
      errors: [],
    };
  }
}

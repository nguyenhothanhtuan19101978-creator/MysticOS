export interface DomainSynchronizationRequest<T = unknown> {
  domain: string;
  records: T[];
}

export interface DomainSynchronizationResult {
  success: boolean;
  domain: string;
  synchronizedRecords: number;
  errors: string[];
}

export interface DomainSynchronizationContract<T = unknown> {
  synchronize(
    request: DomainSynchronizationRequest<T>
  ): Promise<DomainSynchronizationResult>;
}
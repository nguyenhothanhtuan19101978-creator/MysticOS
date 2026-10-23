import type {
  ExcelDomainAdapterContract
} from "./contracts/ExcelDomainAdapterContract";


export class ExcelDomainAdapterRegistry {

  private adapters =
    new Map<string, ExcelDomainAdapterContract>();


  register(
    domain: string,
    adapter: ExcelDomainAdapterContract
  ) {

    this.adapters.set(
      domain,
      adapter
    );

  }


  get(
    domain: string
  ) {

    return this.adapters.get(domain);

  }

}

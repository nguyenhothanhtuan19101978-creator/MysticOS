import type {
  DataExchangePolicy
} from "./contracts/DataExchangePolicyContract";


export class DataExchangePolicyRegistry {

  private policies =
    new Map<string, DataExchangePolicy>();


  register(
    policy: DataExchangePolicy
  ) {

    this.policies.set(
      policy.domain,
      policy
    );

  }


  get(
    domain: string
  ) {

    return this.policies.get(domain);

  }

}

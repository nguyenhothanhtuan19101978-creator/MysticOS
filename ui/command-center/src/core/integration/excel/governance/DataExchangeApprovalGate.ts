export class DataExchangeApprovalGate {


  requireApproval(
    domain: string
  ): boolean {

    return (
      domain === "founder"
    );

  }


}
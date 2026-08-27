import type {
  ExcelContinuityEvent,
} from "./ExcelContinuityEvent";

export class ExcelContinuityQuery {

  private readonly ledger: {
    getAll(): ExcelContinuityEvent[];
  };

  constructor(
    ledger: {
      getAll(): ExcelContinuityEvent[];
    }
  ) {
    this.ledger = ledger;
  }

  findByDomain(
    domain: string
  ): ExcelContinuityEvent[] {

    return this.ledger
      .getAll()
      .filter(
        (event) =>
          event.domain === domain
      );
  }
}
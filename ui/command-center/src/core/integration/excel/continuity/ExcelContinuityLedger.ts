import type {
  ExcelContinuityEvent,
} from "./ExcelContinuityEvent";

export class ExcelContinuityLedger {

  private events: ExcelContinuityEvent[] = [];

  append(
    event: ExcelContinuityEvent
  ): void {
    this.events.push(event);
  }

  getAll(): ExcelContinuityEvent[] {
    return [
      ...this.events,
    ];
  }
}
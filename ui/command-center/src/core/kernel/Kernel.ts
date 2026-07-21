export type KernelState =
  | "OFFLINE"
  | "BOOTING"
  | "ONLINE"
  | "SHUTTING_DOWN";

export class Kernel {
  private state: KernelState = "OFFLINE";
  private bootTime = 0;

  async boot(): Promise<void> {
    if (this.state !== "OFFLINE") return;

    this.state = "BOOTING";

    await new Promise((resolve) => setTimeout(resolve, 500));

    this.bootTime = Date.now();
    this.state = "ONLINE";
  }

  async shutdown(): Promise<void> {
    if (this.state !== "ONLINE") return;

    this.state = "SHUTTING_DOWN";

    await new Promise((resolve) => setTimeout(resolve, 300));

    this.state = "OFFLINE";
  }

  getState(): KernelState {
    return this.state;
  }

  isOnline(): boolean {
    return this.state === "ONLINE";
  }

  getUptime(): number {
    if (!this.isOnline()) return 0;

    return Math.floor((Date.now() - this.bootTime) / 1000);
  }
}
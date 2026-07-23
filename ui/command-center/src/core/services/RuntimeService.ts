import type { IService } from "../kernel/types";


export class RuntimeService implements IService {

  id = "runtime";


  private startedAt: number | null = null;

  private running = false;


  async initialize(): Promise<void> {

    this.startedAt = null;

    this.running = false;

  }


  async start(): Promise<void> {

    this.startedAt = Date.now();

    this.running = true;

  }


  async stop(): Promise<void> {

    this.running = false;

  }


  async dispose(): Promise<void> {

    this.startedAt = null;

  }


  isRunning(): boolean {

    return this.running;

  }


  getUptime(): number {

    if (!this.startedAt) {

      return 0;

    }


    return Date.now() - this.startedAt;

  }


  getStatus() {

    return {

      running: this.running,

      uptime: this.getUptime()

    };

  }

}
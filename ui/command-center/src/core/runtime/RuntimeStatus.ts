export interface RuntimeStatus {
  kernel: "ONLINE" | "OFFLINE";
  registry: "ONLINE" | "OFFLINE";
  events: "ONLINE" | "OFFLINE";
  messageBus: "ONLINE" | "OFFLINE";
  memory: "ONLINE" | "OFFLINE";

  version: string;

  uptime: number;
}

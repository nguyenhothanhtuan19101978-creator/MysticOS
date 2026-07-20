export interface RuntimeStatus {
  version: string;
  state: "BOOTING" | "READY" | "RUNNING" | "ERROR";
  uptime: number;
  modules: number;
}
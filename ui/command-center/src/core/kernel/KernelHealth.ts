export interface KernelHealth {
  status: "OK" | "WARNING" | "ERROR";

  uptime: number;

  services: number;
}
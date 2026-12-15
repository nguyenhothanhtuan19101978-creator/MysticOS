import type { Server } from "node:http";

import { CloseResources } from "./CloseResources.js";

export type HttpServerShutdownFailure = "resource-cleanup" | "server-shutdown";

export function shutdownHttpServer(
  server: Pick<Server, "close" | "closeAllConnections">,
  resources: CloseResources,
  onFailure: (failure: HttpServerShutdownFailure) => void,
  gracePeriodMs = 5_000,
  onComplete?: () => void,
): void {
  const forceCloseTimer = setTimeout(
    () => server.closeAllConnections(),
    gracePeriodMs,
  );
  forceCloseTimer.unref();

  server.close((error) => {
    clearTimeout(forceCloseTimer);
    try {
      resources.close();
    } catch {
      onFailure("resource-cleanup");
    }
    if (error) onFailure("server-shutdown");
    onComplete?.();
  });
}

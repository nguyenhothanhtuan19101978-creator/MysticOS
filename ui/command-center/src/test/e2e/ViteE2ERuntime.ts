import { createServer, type ViteDevServer } from "vite";
import viteConfig from "../../../vite.config";

const E2E_HOST = "localhost";
const E2E_PORT = 5173;

let server: ViteDevServer | null = null;

export async function startViteE2ERuntime(): Promise<void> {
  if (server) {
    return;
  }

  server = await createServer({
    ...viteConfig,
    server: {
      ...(viteConfig.server ?? {}),
      host: E2E_HOST,
      port: E2E_PORT,
      strictPort: true,
    },
  });

  await server.listen();
}

export async function stopViteE2ERuntime(): Promise<void> {
  if (!server) {
    return;
  }

  const current = server;
  server = null;

  await current.close();
}
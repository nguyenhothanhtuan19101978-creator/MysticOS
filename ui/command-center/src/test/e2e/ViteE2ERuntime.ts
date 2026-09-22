import {
  createServer,
  type ViteDevServer,
} from "vite";

const E2E_HOST = "127.0.0.1";
const E2E_PORT = 5173;
const E2E_BROWSER_PORT = 5174;

const E2E_BROWSER_TARGET_URL =
  `http://${E2E_HOST}:${E2E_BROWSER_PORT}/e2e-reality.html`;

let server: ViteDevServer | null = null;
let browserServer: ViteDevServer | null = null;

export async function startViteE2ERuntime(): Promise<void> {
  if (server || browserServer) {
    return;
  }

  process.env.MYSTICOS_REALITY_TARGET_URL =
    E2E_BROWSER_TARGET_URL;

  const { default: viteConfig } =
    await import("../../../vite.config");

  server = await createServer({
    ...viteConfig,

    server: {
      ...(viteConfig.server ?? {}),
      host: E2E_HOST,
      port: E2E_PORT,
      strictPort: true,
    },
  });

  const browserPlugins =
    (viteConfig.plugins ?? []).filter(
      (plugin) =>
        !(
          typeof plugin === "object" &&
          plugin !== null &&
          !Array.isArray(plugin) &&
          "name" in plugin &&
          plugin.name ===
            "mysticos-council-code-evidence"
        ),
    );

  browserServer = await createServer({
    ...viteConfig,

    plugins: browserPlugins,

    server: {
      ...(viteConfig.server ?? {}),
      host: E2E_HOST,
      port: E2E_BROWSER_PORT,
      strictPort: true,
    },
  });

  await server.listen();
  await browserServer.listen();
}

export async function stopViteE2ERuntime(): Promise<void> {
  const currentServer = server;
  const currentBrowserServer = browserServer;

  server = null;
  browserServer = null;

  if (currentBrowserServer) {
    await currentBrowserServer.close();
  }

  if (currentServer) {
    await currentServer.close();
  }
}

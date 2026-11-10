import { randomBytes } from "node:crypto";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { createServer, type ViteDevServer } from "vite";
import react from "@vitejs/plugin-react";

const E2E_HOST = "127.0.0.1";
const E2E_PORT = 5173;
const E2E_BROWSER_PORT = 5174;

const E2E_BROWSER_TARGET_URL = `http://${E2E_HOST}:${E2E_BROWSER_PORT}/e2e-reality.html`;

let server: ViteDevServer | null = null;
let browserServer: ViteDevServer | null = null;

let runtimeUsers = 0;
let idempotencyStoreDirectory: string | null = null;
let startPromise: Promise<void> | null = null;
let stopPromise: Promise<void> | null = null;

export async function startViteE2ERuntime(): Promise<void> {
  runtimeUsers += 1;

  console.log("=== E2E RUNTIME: ACQUIRE ===", {
    runtimeUsers,
  });

  if (server && browserServer) {
    console.log("=== E2E RUNTIME: ALREADY ACTIVE ===", {
      runtimeUsers,
    });
    return;
  }

  if (startPromise) {
    await startPromise;
    return;
  }

  startPromise = (async () => {
    process.env.MYSTICOS_REALITY_TARGET_URL = E2E_BROWSER_TARGET_URL;
    process.env.MYSTICOS_REALITY_ALLOWED_TARGET_HOSTS = E2E_HOST;
    idempotencyStoreDirectory = await mkdtemp(
      join(tmpdir(), "mysticos-council-reality-e2e-"),
    );
    process.env.MYSTICOS_REALITY_IDEMPOTENCY_STORE_DIR = idempotencyStoreDirectory;
    process.env.MYSTICOS_REALITY_IDEMPOTENCY_ENCRYPTION_KEY =
      randomBytes(32).toString("hex");

    console.log("=== E2E RUNTIME: BEFORE VITE CONFIG IMPORT ===");

    const { default: viteConfig } = await import("../../../vite.config");

    console.log("=== E2E RUNTIME: VITE CONFIG IMPORT COMPLETE ===");

    server = await createServer({
      ...viteConfig,
      cacheDir: "node_modules/.vite-e2e-app",
      server: {
        ...(viteConfig.server ?? {}),
        host: E2E_HOST,
        port: E2E_PORT,
        strictPort: true,
        hmr: false,
      },
    });

    console.log("=== E2E SERVER 5173 CREATED ===");

    browserServer = await createServer({
      root: viteConfig.root,
      plugins: [react()],
      cacheDir: "node_modules/.vite-e2e-browser",
      optimizeDeps: {
        include: ["react", "react-dom", "react-dom/client"],
      },
      server: {
        host: E2E_HOST,
        port: E2E_BROWSER_PORT,
        strictPort: true,
        hmr: false,
      },
      appType: "spa",
    });

    console.log("=== E2E BROWSER SERVER 5174 CREATED ===");

    browserServer.middlewares.use((req, res, next) => {
      console.log("=== E2E BROWSER SERVER REQUEST ===", {
        method: req.method,
        url: req.url,
      });

      res.on("finish", () => {
        console.log("=== E2E BROWSER SERVER RESPONSE ===", {
          method: req.method,
          url: req.url,
          statusCode: res.statusCode,
        });
      });

      res.on("close", () => {
        console.log("=== E2E BROWSER SERVER RESPONSE CLOSE ===", {
          method: req.method,
          url: req.url,
          statusCode: res.statusCode,
        });
      });

      next();
    });

    console.log("=== E2E RUNTIME: BEFORE SERVER 5173 LISTEN ===");

    await server.listen();

    console.log("=== E2E SERVER 5173 READY ===", {
      httpServerPresent: Boolean(server.httpServer),
      listening: server.httpServer?.listening,
    });

    console.log("=== E2E RUNTIME: BEFORE BROWSER SERVER 5174 LISTEN ===");

    await browserServer.listen();

    console.log("=== E2E BROWSER SERVER 5174 READY ===", {
      httpServerPresent: Boolean(browserServer.httpServer),
      listening: browserServer.httpServer?.listening,
    });

    console.log("=== E2E BROWSER TARGET ===", E2E_BROWSER_TARGET_URL);

    const response = await fetch(E2E_BROWSER_TARGET_URL);

    console.log("=== E2E BROWSER DIRECT FETCH ===", {
      status: response.status,
      ok: response.ok,
      url: response.url,
    });

    console.log("=== E2E RUNTIME: START COMPLETE ===", {
      server5173Listening: server.httpServer?.listening,
      browserServer5174Listening: browserServer.httpServer?.listening,
    });
  })();

  try {
    await startPromise;
  } catch (error) {
    const failedServer = server;
    const failedBrowserServer = browserServer;

    server = null;
    browserServer = null;

    try {
      if (failedBrowserServer) {
        await failedBrowserServer.close();
      }
    } finally {
      if (failedServer) {
        await failedServer.close();
      }
    }

    runtimeUsers = Math.max(0, runtimeUsers - 1);
    if (idempotencyStoreDirectory) {
      await rm(idempotencyStoreDirectory, { recursive: true, force: true });
      idempotencyStoreDirectory = null;
    }
    throw error;
  } finally {
    startPromise = null;
  }
}

export async function stopViteE2ERuntime(): Promise<void> {
  runtimeUsers = Math.max(0, runtimeUsers - 1);

  console.log("=== E2E RUNTIME: RELEASE ===", {
    runtimeUsers,
    serverPresent: Boolean(server),
    browserServerPresent: Boolean(browserServer),
  });

  if (runtimeUsers > 0) {
    console.log("=== E2E RUNTIME: STOP SKIPPED — USERS REMAIN ===", {
      runtimeUsers,
    });
    return;
  }

  if (stopPromise) {
    await stopPromise;
    return;
  }

  const currentServer = server;
  const currentBrowserServer = browserServer;

  if (!currentServer && !currentBrowserServer) {
    console.log("=== E2E RUNTIME: STOP SKIPPED — NOT RUNNING ===");
    return;
  }

  server = null;
  browserServer = null;

  stopPromise = (async () => {
    console.log("=== E2E RUNTIME: STOP BEGIN ===");

    if (currentBrowserServer) {
      console.log("=== E2E RUNTIME: BEFORE BROWSER SERVER 5174 CLOSE ===", {
        listening: currentBrowserServer.httpServer?.listening,
      });

      await currentBrowserServer.close();

      console.log("=== E2E RUNTIME: AFTER BROWSER SERVER 5174 CLOSE ===", {
        listening: currentBrowserServer.httpServer?.listening,
      });
    }

    if (currentServer) {
      console.log("=== E2E RUNTIME: BEFORE SERVER 5173 CLOSE ===", {
        listening: currentServer.httpServer?.listening,
      });

      await currentServer.close();

      console.log("=== E2E RUNTIME: AFTER SERVER 5173 CLOSE ===", {
        listening: currentServer.httpServer?.listening,
      });
    }

    if (idempotencyStoreDirectory) {
      await rm(idempotencyStoreDirectory, { recursive: true, force: true });
      idempotencyStoreDirectory = null;
    }

    console.log("=== E2E RUNTIME: STOP COMPLETE ===");
  })();

  try {
    await stopPromise;
  } finally {
    stopPromise = null;
  }
}

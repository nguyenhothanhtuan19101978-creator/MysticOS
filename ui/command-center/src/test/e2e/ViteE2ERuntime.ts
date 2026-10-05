import {
  createServer,
  type ViteDevServer,
} from "vite";
import react from "@vitejs/plugin-react";

const E2E_HOST = "127.0.0.1";
const E2E_PORT = 5173;
const E2E_BROWSER_PORT = 5174;

const E2E_BROWSER_TARGET_URL =
  `http://${E2E_HOST}:${E2E_BROWSER_PORT}/e2e-reality.html`;

let server: ViteDevServer | null = null;
let browserServer: ViteDevServer | null = null;

export async function startViteE2ERuntime(): Promise<void> {
  if (server || browserServer) {
    console.log(
      "=== E2E RUNTIME: START SKIPPED ===",
      {
        serverPresent:
          Boolean(server),

        browserServerPresent:
          Boolean(browserServer),
      },
    );

    return;
  }

  process.env.MYSTICOS_REALITY_TARGET_URL =
    E2E_BROWSER_TARGET_URL;

  console.log(
    "=== E2E RUNTIME: BEFORE VITE CONFIG IMPORT ===",
  );

  const { default: viteConfig } =
    await import("../../../vite.config");

  console.log(
    "=== E2E RUNTIME: VITE CONFIG IMPORT COMPLETE ===",
  );

  server =
    await createServer({
      ...viteConfig,

      cacheDir:
        "node_modules/.vite-e2e-app",

      server: {
        ...(viteConfig.server ?? {}),
        host:
          E2E_HOST,
        port:
          E2E_PORT,
        strictPort:
          true,
        hmr:
          false,
      },
    });

  console.log(
    "=== E2E SERVER 5173 CREATED ===",
  );

  browserServer =
    await createServer({
      root:
        viteConfig.root,

      plugins: [
        react(),
      ],

      cacheDir:
        "node_modules/.vite-e2e-browser",

      optimizeDeps: {
        include: [
          "react",
          "react-dom",
          "react-dom/client",
        ],
      },

      server: {
        host:
          E2E_HOST,

        port:
          E2E_BROWSER_PORT,

        strictPort:
          true,

        hmr:
          false,
      },

      appType:
        "spa",
    });

  console.log(
    "=== E2E BROWSER SERVER 5174 CREATED ===",
  );

  browserServer.middlewares.use(
    (
      req,
      res,
      next,
    ) => {
      console.log(
        "=== E2E BROWSER SERVER REQUEST ===",
        {
          method:
            req.method,

          url:
            req.url,
        },
      );

      res.on(
        "finish",
        () => {
          console.log(
            "=== E2E BROWSER SERVER RESPONSE ===",
            {
              method:
                req.method,

              url:
                req.url,

              statusCode:
                res.statusCode,
            },
          );
        },
      );

      res.on(
        "close",
        () => {
          console.log(
            "=== E2E BROWSER SERVER RESPONSE CLOSE ===",
            {
              method:
                req.method,

              url:
                req.url,

              statusCode:
                res.statusCode,
            },
          );
        },
      );

      next();
    },
  );

  console.log(
    "=== E2E RUNTIME: BEFORE SERVER 5173 LISTEN ===",
  );

  await server.listen();

  console.log(
    "=== E2E SERVER 5173 READY ===",
    {
      httpServerPresent:
        Boolean(server.httpServer),

      listening:
        server.httpServer?.listening,
    },
  );

  if (server.httpServer) {
    server.httpServer.on(
      "close",
      () => {
        console.log(
          "=== E2E SERVER 5173 HTTP CLOSE EVENT ===",
        );
      },
    );

    server.httpServer.on(
      "error",
      (error) => {
        console.error(
          "=== E2E SERVER 5173 HTTP ERROR EVENT ===",
          error,
        );
      },
    );
  }

  console.log(
    "=== E2E RUNTIME: BEFORE BROWSER SERVER 5174 LISTEN ===",
  );

  await browserServer.listen();

  console.log(
    "=== E2E BROWSER SERVER 5174 READY ===",
    {
      httpServerPresent:
        Boolean(browserServer.httpServer),

      listening:
        browserServer.httpServer?.listening,
    },
  );

  if (browserServer.httpServer) {
    browserServer.httpServer.on(
      "close",
      () => {
        console.log(
          "=== E2E BROWSER SERVER 5174 HTTP CLOSE EVENT ===",
        );
      },
    );

    browserServer.httpServer.on(
      "error",
      (error) => {
        console.error(
          "=== E2E BROWSER SERVER 5174 HTTP ERROR EVENT ===",
          error,
        );
      },
    );
  }

  console.log(
    "=== E2E BROWSER TARGET ===",
    E2E_BROWSER_TARGET_URL,
  );

  const response =
    await fetch(
      E2E_BROWSER_TARGET_URL,
    );

  console.log(
    "=== E2E BROWSER DIRECT FETCH ===",
    {
      status:
        response.status,

      ok:
        response.ok,

      url:
        response.url,
    },
  );

  const body =
    await response.text();

  console.log(
    "=== E2E BROWSER DIRECT FETCH BODY ===",
    {
      length:
        body.length,

      preview:
        body.slice(
          0,
          300,
        ),
    },
  );

  console.log(
    "=== E2E RUNTIME: START COMPLETE ===",
    {
      server5173Listening:
        server.httpServer?.listening,

      browserServer5174Listening:
        browserServer.httpServer?.listening,
    },
  );
}

export async function stopViteE2ERuntime(): Promise<void> {
  console.log(
    "=== E2E RUNTIME: STOP CALLED ===",
    {
      serverPresent:
        Boolean(server),

      browserServerPresent:
        Boolean(browserServer),

      server5173Listening:
        server?.httpServer?.listening,

      browserServer5174Listening:
        browserServer?.httpServer?.listening,
    },
  );

  const currentServer =
    server;

  const currentBrowserServer =
    browserServer;

  server = null;
  browserServer = null;

  if (currentBrowserServer) {
    console.log(
      "=== E2E RUNTIME: BEFORE BROWSER SERVER 5174 CLOSE ===",
      {
        listening:
          currentBrowserServer.httpServer?.listening,
      },
    );

    await currentBrowserServer.close();

    console.log(
      "=== E2E RUNTIME: AFTER BROWSER SERVER 5174 CLOSE ===",
      {
        listening:
          currentBrowserServer.httpServer?.listening,
      },
    );
  }

  if (currentServer) {
    console.log(
      "=== E2E RUNTIME: BEFORE SERVER 5173 CLOSE ===",
      {
        listening:
          currentServer.httpServer?.listening,
      },
    );

    await currentServer.close();

    console.log(
      "=== E2E RUNTIME: AFTER SERVER 5173 CLOSE ===",
      {
        listening:
          currentServer.httpServer?.listening,
      },
    );
  }

  console.log(
    "=== E2E RUNTIME: STOP COMPLETE ===",
  );
}

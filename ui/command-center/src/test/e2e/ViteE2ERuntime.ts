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



  browserServer =
    await createServer({

      root:
        viteConfig.root,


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


      next();

    },
  );



  await server.listen();


  console.log(
    "=== E2E SERVER 5173 READY ===",
  );



  await browserServer.listen();


  console.log(
    "=== E2E BROWSER SERVER 5174 READY ===",
  );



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

}



export async function stopViteE2ERuntime(): Promise<void> {

  const currentServer =
    server;

  const currentBrowserServer =
    browserServer;


  server = null;
  browserServer = null;



  if (currentBrowserServer) {

    await currentBrowserServer.close();

  }



  if (currentServer) {

    await currentServer.close();

  }

}
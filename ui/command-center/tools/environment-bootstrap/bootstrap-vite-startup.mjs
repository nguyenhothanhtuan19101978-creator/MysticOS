export async function startBootstrapViteStack({
  mode,
  vitePort,
  root,
  resolvePath,
  existsSync,
  assertPortAvailable,
  startNode,
  waitForPort,
  startCaddyIngress,
  log,
}) {
  const label = mode === "preview" ? "Vite preview" : "Vite development server";
  await assertPortAvailable(vitePort, label);

  const viteWrapper = resolvePath(
    root,
    "tools",
    "excel-encryption-server",
    "dev.mjs",
  );
  if (!existsSync(viteWrapper)) {
    throw new Error("Existing Excel/Vite development launcher is missing.");
  }

  log("Starting the existing Excel service and Vite launcher.");
  const viteLauncher = startNode(
    [viteWrapper, ...(mode === "preview" ? ["preview"] : [])],
    "Vite/Excel development server",
  );
  await waitForPort(vitePort, viteLauncher, label);

  if (mode === "start") {
    await startCaddyIngress(vitePort);
  }

  return viteLauncher;
}

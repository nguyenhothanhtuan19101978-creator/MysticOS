const ws = new WebSocket(process.env.MYSTICOS_WS);

let id = 0;
const pending = new Map();

function waitForOpen() {
  return new Promise((resolve, reject) => {
    if (ws.readyState === WebSocket.OPEN) {
      resolve();
      return;
    }

    ws.onopen = () => resolve();
    ws.onerror = err => reject(err);
  });
}

function cdp(method, params = {}) {
  return new Promise((resolve, reject) => {
    const requestId = ++id;

    pending.set(requestId, { resolve, reject });

    ws.send(JSON.stringify({
      id: requestId,
      method,
      params
    }));
  });
}

ws.onmessage = event => {
  const msg = JSON.parse(event.data);

  if (msg.id && pending.has(msg.id)) {
    const p = pending.get(msg.id);
    pending.delete(msg.id);

    if (msg.error) p.reject(msg.error);
    else p.resolve(msg);
  }
};

(async () => {
  try {
    await waitForOpen();

    await cdp("Runtime.enable");

    const result = await cdp("Runtime.evaluate", {
      expression: `
        JSON.stringify(
          performance
            .getEntriesByType("resource")
            .map(x => x.name)
            .filter(x =>
              x.includes("/src/") ||
              x.includes("CouncilConsultation") ||
              x.includes("@vite") ||
              x.includes(".tsx")
            ),
          null,
          2
        )
      `,
      returnByValue: true
    });

    console.log("=== LOADED MODULE RESOURCES ===");
    console.log(result.result?.result?.value ?? result);

  } catch (err) {
    console.error("PROBE ERROR:", err);
  } finally {
    ws.close();
  }
})();

ws.onerror = err => {
  console.error("CDP ERROR:", err);
};

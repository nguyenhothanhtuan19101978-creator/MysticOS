const ws = new WebSocket(process.env.MYSTICOS_WS);

let id = 0;
const pending = new Map();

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

  if (msg.method === "Runtime.consoleAPICalled") {
    const values = (msg.params.args || []).map(arg =>
      arg.value ?? arg.description ?? ""
    );

    console.log(
      "[BROWSER-CONSOLE]",
      msg.params.type,
      ...values
    );
  }

  if (msg.id && pending.has(msg.id)) {
    const p = pending.get(msg.id);
    pending.delete(msg.id);

    if (msg.error) p.reject(msg.error);
    else p.resolve(msg);
  }
};

ws.onopen = async () => {
  try {
    await cdp("Runtime.enable");
    await cdp("Page.enable");

    console.log("=== RELOADING PAGE ===");

    await cdp("Page.reload", {
      ignoreCache: true
    });

    await new Promise(resolve => setTimeout(resolve, 5000));

    console.log("=== DONE ===");
    ws.close();
  } catch (error) {
    console.error("PROBE ERROR:", error);
    ws.close();
  }
};

ws.onclose = event =>
  console.log("CDP CLOSED", event.code, event.reason);

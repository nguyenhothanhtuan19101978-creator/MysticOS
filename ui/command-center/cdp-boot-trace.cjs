const ws = new WebSocket(process.env.MYSTICOS_WS);

const logs = [];

ws.onopen = () => {
  ws.send(JSON.stringify({
    id: 1,
    method: "Runtime.enable"
  }));

  ws.send(JSON.stringify({
    id: 2,
    method: "Log.enable"
  }));

  setTimeout(() => {
    ws.send(JSON.stringify({
      id: 3,
      method: "Page.reload",
      params: { ignoreCache: true }
    }));
  }, 200);
};

ws.onmessage = event => {
  const msg = JSON.parse(event.data);

  if (msg.method === "Runtime.consoleAPICalled") {
    const args = msg.params.args || [];
    const text = args
      .map(a => a.value ?? a.description ?? "")
      .join(" ");

    logs.push(`[console.${msg.params.type}] ${text}`);
    console.log(`[BROWSER] ${text}`);
  }

  if (msg.method === "Log.entryAdded") {
    const entry = msg.params.entry;
    console.log(`[LOG.${entry.level}] ${entry.text}`);
  }

  if (msg.method === "Runtime.exceptionThrown") {
    console.log(
      "[EXCEPTION]",
      msg.params.exceptionDetails?.text ||
      msg.params.exceptionDetails?.exception?.description ||
      JSON.stringify(msg.params.exceptionDetails)
    );
  }

  if (msg.method === "Page.loadEventFired") {
    setTimeout(() => {
      console.log("\n===== BOOT TRACE =====");
      console.log(logs.join("\n"));
      console.log("======================");
      ws.close();
    }, 2000);
  }
};

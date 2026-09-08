const WebSocket = globalThis.WebSocket;
const ws = new WebSocket(process.env.MYSTICOS_WS);

ws.onopen = () => {
  ws.send(JSON.stringify({
    id: 1,
    method: "Runtime.enable"
  }));

  ws.send(JSON.stringify({
    id: 2,
    method: "Page.enable"
  }));

  ws.send(JSON.stringify({
    id: 3,
    method: "Page.reload",
    params: { ignoreCache: true }
  }));
};

ws.onmessage = e => {
  const m = JSON.parse(e.data);

  if (
    m.method === "Runtime.consoleAPICalled" &&
    m.params?.args
  ) {
    const text = m.params.args
      .map(a => a.value ?? a.description ?? "")
      .join(" ");

    if (
      text.includes("[SECCTX]") ||
      text.includes("[MYSTICOS-BOOT] READY")
    ) {
      console.log(text);
    }
  }
};

const ws = new WebSocket(process.env.MYSTICOS_WS);

ws.onopen = () => {
  console.log("CDP CONNECTED");

  ws.send(JSON.stringify({
    id: 1,
    method: "Runtime.evaluate",
    params: {
      expression: "JSON.stringify({url:location.href,readyState:document.readyState})",
      returnByValue: true
    }
  }));
};

ws.onmessage = event => {
  const msg = JSON.parse(event.data);

  if (msg.id === 1) {
    console.log(msg.result?.result?.value ?? JSON.stringify(msg, null, 2));
    ws.close();
  }
};

ws.onerror = err => {
  console.error("CDP ERROR", err);
};

ws.onclose = event => {
  console.log("CDP CLOSED", event.code, event.reason);
};

const WebSocket = globalThis.WebSocket;
const ws = new WebSocket(process.env.MYSTICOS_WS);

let id = 1;

ws.onopen = () => {
  ws.send(
    JSON.stringify({
      id: id++,
      method: "Runtime.enable",
    }),
  );

  ws.send(
    JSON.stringify({
      id: id++,
      method: "Runtime.evaluate",
      params: {
        expression: `
(() => {
  const el = [...document.querySelectorAll("button")]
    .map((b, i) => ({i, text: b.innerText}));

  return {
    url: location.href,
    ready: document.readyState,
    buttons: el
  };
})()
      `,
        returnByValue: true,
      },
    }),
  );
};

ws.onmessage = (e) => {
  const m = JSON.parse(e.data);

  if (m.id === 2) {
    console.log(JSON.stringify(m.result?.result?.value ?? m.result, null, 2));
    ws.close();
  }
};

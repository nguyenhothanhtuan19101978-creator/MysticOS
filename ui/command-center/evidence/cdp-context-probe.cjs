const WebSocket = globalThis.WebSocket;
const ws = new WebSocket(process.env.MYSTICOS_WS);

function send(id, method, params = {}) {
  ws.send(JSON.stringify({id, method, params}));
}

ws.onopen = () => {
  send(1, "Runtime.enable");
  send(2, "Runtime.evaluate", {
    expression: `
(() => {
  const candidates = [
    "./src/core/security/context/SecurityContextManager.ts",
    "/src/core/security/context/SecurityContextManager.ts"
  ];

  return {
    url: location.href,
    readyState: document.readyState,
    bodyHasGroundedNo: document.body.innerText.includes("Grounded: NO"),
    bodyHasGroundedYes: document.body.innerText.includes("Grounded: YES"),
    webpackKeys: Object.keys(globalThis).filter(k =>
      /vite|webpack|security|mystic/i.test(k)
    ),
    candidateImports: candidates
  };
})()
    `,
    returnByValue: true,
    awaitPromise: true
  });
};

ws.onmessage = e => {
  const m = JSON.parse(e.data);
  if (m.id === 2) {
    console.log(JSON.stringify(m.result?.result?.value, null, 2));
    ws.close();
  }
};

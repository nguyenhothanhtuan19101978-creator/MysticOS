const ws = new WebSocket(process.env.MYSTICOS_WS);

ws.onopen = () => {
  ws.send(JSON.stringify({
    id: 1,
    method: "Runtime.evaluate",
    params: {
      expression: `JSON.stringify({
        url: location.href,
        hasSecurityContext:
          typeof window !== "undefined"
            ? Object.keys(window).filter(k => k.toLowerCase().includes("security"))
            : [],
        bodyText: document.body.innerText.slice(0, 5000)
      })`,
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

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
  if (msg.id && pending.has(msg.id)) {
    const p = pending.get(msg.id);
    pending.delete(msg.id);
    msg.error ? p.reject(msg.error) : p.resolve(msg);
  }
};

ws.onopen = async () => {
  try {
    await cdp("Runtime.enable");

    const result = await cdp("Runtime.evaluate", {
      expression: `
        (() => {
          const button = [...document.querySelectorAll("button")].at(-1);
          const propsKey = Object.keys(button || {})
            .find(k => k.startsWith("__reactProps$"));

          const handler = propsKey
            ? button[propsKey]?.onClick
            : null;

          return JSON.stringify({
            href: location.href,
            buttonText: button?.textContent,
            handlerSource:
              typeof handler === "function"
                ? String(handler)
                : null,
            hasProbeMarker:
              typeof handler === "function" &&
              String(handler).includes("CDP-PROBE")
          }, null, 2);
        })()
      `,
      returnByValue: true
    });

    console.log("=== RUNTIME CLOSURE ===");
    console.log(result?.result?.result?.value);

    ws.close();
  } catch (error) {
    console.error(error);
    ws.close();
  }
};

ws.onclose = event =>
  console.log("CDP CLOSED", event.code, event.reason);

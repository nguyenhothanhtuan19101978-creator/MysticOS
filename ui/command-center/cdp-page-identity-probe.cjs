const ws = new WebSocket(process.env.MYSTICOS_WS);

let id = 0;
const pending = new Map();

function cdp(method, params = {}) {
  return new Promise((resolve, reject) => {
    const requestId = ++id;
    pending.set(requestId, { resolve, reject });
    ws.send(JSON.stringify({ id: requestId, method, params }));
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
          const buttons = [...document.querySelectorAll("button")];

          const ask = buttons.find(
            el => el.textContent?.trim() === "H?i"
          );

          return JSON.stringify({
            href: location.href,
            readyState: document.readyState,
            title: document.title,
            buttonCount: buttons.length,
            buttons: buttons.map((b, i) => ({
              i,
              text: b.textContent?.trim()
            })),
            askFound: !!ask,
            reactKeys: ask
              ? Object.keys(ask).filter(k =>
                  k.startsWith("__react")
                )
              : []
          }, null, 2);
        })()
      `,
      returnByValue: true
    });

    console.log("=== SAME SESSION INSPECTION ===");
    console.log(result?.result?.result?.value);

    await new Promise(resolve => setTimeout(resolve, 1000));
    ws.close();

  } catch (error) {
    console.error("PROBE ERROR:", error);
    ws.close();
  }
};

ws.onclose = event =>
  console.log("CDP CLOSED", event.code, event.reason);

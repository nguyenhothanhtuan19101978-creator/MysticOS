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

    console.log("=== REAL DOM CLICK ===");

    const result = await cdp("Runtime.evaluate", {
      expression: `
        (() => {
          const buttons = [...document.querySelectorAll("button")];
          const button = buttons[8];

          if (!button) {
            return JSON.stringify({
              error: "NO_BUTTON_8",
              count: buttons.length
            });
          }

          button.click();

          return JSON.stringify({
            ok: true,
            text: button.textContent
          });
        })()
      `,
      returnByValue: true
    });

    console.log(result?.result?.result?.value);

    console.log("=== WAITING 8 SECONDS ===");

    await new Promise(resolve =>
      setTimeout(resolve, 8000)
    );

    ws.close();

  } catch (error) {
    console.error("PROBE ERROR:", error);
    ws.close();
  }
};

ws.onclose = event =>
  console.log("CDP CLOSED", event.code, event.reason);

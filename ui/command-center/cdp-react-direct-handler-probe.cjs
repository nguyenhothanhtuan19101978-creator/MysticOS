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

    if (msg.error) p.reject(msg.error);
    else p.resolve(msg);
  }
};

ws.onopen = async () => {
  try {
    await cdp("Runtime.enable");

    const inspect = await cdp("Runtime.evaluate", {
      expression: `
        (() => {
          const buttons = [...document.querySelectorAll("button")];
          const button = buttons[8];

          if (!button) {
            return JSON.stringify({
              error: "NO_BUTTON_8",
              buttonCount: buttons.length
            });
          }

          const propsKey = Object.keys(button)
            .find(k => k.startsWith("__reactProps$"));

          if (!propsKey) {
            return JSON.stringify({
              error: "NO_REACT_PROPS",
              text: button.textContent
            });
          }

          const props = button[propsKey];

          return JSON.stringify({
            text: button.textContent,
            propsKey,
            hasOnClick: typeof props.onClick === "function",
            handlerSource:
              typeof props.onClick === "function"
                ? String(props.onClick)
                : null
          }, null, 2);
        })()
      `,
      returnByValue: true
    });

    console.log("=== HANDLER INSPECTION ===");
    console.log(inspect?.result?.result?.value);

    const invoke = await cdp("Runtime.evaluate", {
      expression: `
        (() => {
          const buttons = [...document.querySelectorAll("button")];
          const button = buttons[8];

          if (!button) {
            return JSON.stringify({ error: "NO_BUTTON_8" });
          }

          const propsKey = Object.keys(button)
            .find(k => k.startsWith("__reactProps$"));

          if (!propsKey) {
            return JSON.stringify({ error: "NO_REACT_PROPS" });
          }

          const handler = button[propsKey].onClick;

          if (typeof handler !== "function") {
            return JSON.stringify({
              error: "ONCLICK_NOT_FUNCTION"
            });
          }

          try {
            handler({
              type: "click",
              preventDefault() {},
              stopPropagation() {},
              nativeEvent: {}
            });

            return JSON.stringify({
              ok: true,
              invokedDirectly: true
            });
          } catch (error) {
            return JSON.stringify({
              ok: false,
              error: String(error),
              stack: error?.stack ?? null
            });
          }
        })()
      `,
      returnByValue: true
    });

    console.log("=== DIRECT INVOCATION ===");
    console.log(invoke?.result?.result?.value);

    await new Promise(resolve => setTimeout(resolve, 1500));

    ws.close();

  } catch (error) {
    console.error("PROBE ERROR:", error);
    ws.close();
  }
};

ws.onclose = event =>
  console.log("CDP CLOSED", event.code, event.reason);

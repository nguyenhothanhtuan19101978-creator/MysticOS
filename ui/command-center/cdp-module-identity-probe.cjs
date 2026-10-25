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

    const result = await cdp("Runtime.evaluate", {
      expression: `
        (() => {
          const buttons = [...document.querySelectorAll("button")];
          const button = buttons[8];

          const propsKey = button
            ? Object.keys(button).find(k =>
                k.startsWith("__reactProps$")
              )
            : null;

          const props = propsKey
            ? button[propsKey]
            : null;

          const resources = performance
            .getEntriesByType("resource")
            .map(x => x.name)
            .filter(x =>
              x.includes("CouncilConsultationSurface") ||
              x.includes("SpatialTempleShellSurface")
            );

          return JSON.stringify({
            href: location.href,
            buttonCount: buttons.length,
            buttonText: button?.textContent ?? null,
            propsKey,
            hasOnClick:
              typeof props?.onClick === "function",
            handlerSource:
              typeof props?.onClick === "function"
                ? String(props.onClick)
                : null,
            resources
          }, null, 2);
        })()
      `,
      returnByValue: true
    });

    console.log("=== MODULE IDENTITY ===");
    console.log(result?.result?.result?.value);

    await new Promise(resolve => setTimeout(resolve, 500));

    ws.close();

  } catch (error) {
    console.error("PROBE ERROR:", error);
    ws.close();
  }
};

ws.onclose = event =>
  console.log("CDP CLOSED", event.code, event.reason);

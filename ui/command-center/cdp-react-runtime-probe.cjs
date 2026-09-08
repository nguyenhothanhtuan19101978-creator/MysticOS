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

ws.onerror = err => console.error("CDP ERROR:", err);

ws.onopen = async () => {
  try {
    await cdp("Runtime.enable");

    const result = await cdp("Runtime.evaluate", {
      expression: `
        (() => {
          const elements = [
            ...document.querySelectorAll("input"),
            ...document.querySelectorAll("button")
          ];

          function inspect(el) {
            if (!el) return null;

            const keys = Object.keys(el);
            const reactKeys = keys.filter(k =>
              k.startsWith("__reactProps$") ||
              k.startsWith("__reactFiber$")
            );

            const out = {
              tag: el.tagName,
              text: el.textContent?.trim() || null,
              value: el.value ?? null,
              reactKeys
            };

            for (const key of reactKeys) {
              const value = el[key];

              if (key.startsWith("__reactProps$")) {
                out.props = {
                  keys: Object.keys(value || {}),
                  value: value?.value ?? null,
                  placeholder: value?.placeholder ?? null,
                  onChange: typeof value?.onChange,
                  onClick: typeof value?.onClick
                };
              }

              if (key.startsWith("__reactFiber$")) {
                let fiber = value;
                const chain = [];

                for (let i = 0; fiber && i < 12; i++, fiber = fiber.return) {
                  chain.push({
                    tag: fiber.tag,
                    type:
                      typeof fiber.type === "string"
                        ? fiber.type
                        : fiber.type?.name ||
                          fiber.elementType?.name ||
                          fiber.elementType ||
                          null,
                    key: fiber.key,
                    memoizedPropsKeys:
                      fiber.memoizedProps
                        ? Object.keys(fiber.memoizedProps)
                        : [],
                    memoizedState:
                      fiber.memoizedState
                        ? String(fiber.memoizedState).slice(0, 300)
                        : null
                  });
                }

                out.fiberChain = chain;
              }
            }

            return out;
          }

          return JSON.stringify({
            input: inspect(document.querySelector("input")),
            buttons: [...document.querySelectorAll("button")].map(inspect)
          }, null, 2);
        })()
      `,
      returnByValue: true
    });

    console.log(
      result?.result?.result?.value ??
      JSON.stringify(result, null, 2)
    );

    ws.close();

  } catch (err) {
    console.error("PROBE ERROR:", err);
    ws.close();
  }
};

ws.onclose = e =>
  console.log("CDP CLOSED", e.code, e.reason);

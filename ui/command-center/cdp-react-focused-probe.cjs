const ws = new WebSocket(process.env.MYSTICOS_WS);

let id = 0;

function cdp(method, params = {}) {
  return new Promise((resolve, reject) => {
    const requestId = ++id;
    ws.send(JSON.stringify({
      id: requestId,
      method,
      params
    }));

    const handler = event => {
      const msg = JSON.parse(event.data);
      if (msg.id !== requestId) return;

      ws.removeEventListener("message", handler);

      if (msg.error) reject(msg.error);
      else resolve(msg);
    };

    ws.addEventListener("message", handler);
  });
}

ws.onopen = async () => {
  try {
    const r = await cdp("Runtime.evaluate", {
      expression: `
        (() => {
          function inspect(el) {
            if (!el) return null;

            const reactPropKey =
              Object.keys(el).find(k => k.startsWith("__reactProps$"));

            const reactFiberKey =
              Object.keys(el).find(k => k.startsWith("__reactFiber$"));

            const props = reactPropKey ? el[reactPropKey] : null;
            let fiber = reactFiberKey ? el[reactFiberKey] : null;

            const chain = [];

            for (let i = 0; fiber && i < 15; i++, fiber = fiber.return) {
              const type =
                typeof fiber.type === "string"
                  ? fiber.type
                  : fiber.type?.name ||
                    fiber.elementType?.name ||
                    null;

              chain.push({
                i,
                tag: fiber.tag,
                type,
                key: fiber.key,
                stateNode:
                  fiber.stateNode?.constructor?.name || null,
                memoizedProps:
                  fiber.memoizedProps
                    ? Object.keys(fiber.memoizedProps)
                    : [],
                memoizedState:
                  fiber.memoizedState
                    ? String(fiber.memoizedState).slice(0, 500)
                    : null
              });
            }

            return {
              tag: el.tagName,
              text: el.textContent?.trim() || null,
              value: el.value ?? null,
              props: props ? {
                keys: Object.keys(props),
                value: props.value ?? null,
                placeholder: props.placeholder ?? null,
                onChange: typeof props.onChange,
                onInput: typeof props.onInput,
                onClick: typeof props.onClick
              } : null,
              fiberChain: chain
            };
          }

          return JSON.stringify({
            INPUT: inspect(document.querySelector("input")),
            BUTTONS: [...document.querySelectorAll("button")].map(
              (b, i) => ({
                index: i,
                ...inspect(b)
              })
            )
          }, null, 2);
        })()
      `,
      returnByValue: true
    });

    console.log(r?.result?.result?.value);
  } catch (e) {
    console.error("ERROR:", e);
  } finally {
    ws.close();
  }
};

ws.onclose = e => console.log("CDP CLOSED", e.code);

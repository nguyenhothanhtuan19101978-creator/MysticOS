const ws = new WebSocket(process.env.MYSTICOS_WS);

let id = 0;

function cdp(method, params = {}) {
  return new Promise((resolve, reject) => {
    const n = ++id;

    const handler = event => {
      const msg = JSON.parse(event.data);
      if (msg.id !== n) return;

      ws.removeEventListener("message", handler);
      msg.error ? reject(msg.error) : resolve(msg);
    };

    ws.addEventListener("message", handler);

    ws.send(JSON.stringify({
      id: n,
      method,
      params
    }));
  });
}

ws.onopen = async () => {
  try {
    const r = await cdp("Runtime.evaluate", {
      expression: `
        (() => {
          const input = document.querySelector("input");

          if (!input) {
            return JSON.stringify({error:"NO_INPUT"});
          }

          const fiberKey =
            Object.keys(input).find(k =>
              k.startsWith("__reactFiber$")
            );

          if (!fiberKey) {
            return JSON.stringify({error:"NO_REACT_FIBER"});
          }

          let fiber = input[fiberKey];

          const result = [];

          for (let i = 0; fiber && i < 20; i++, fiber = fiber.return) {
            const type =
              typeof fiber.type === "string"
                ? fiber.type
                : fiber.type?.name ||
                  fiber.elementType?.name ||
                  null;

            result.push({
              i,
              tag: fiber.tag,
              type,
              hooks: fiber.memoizedState
                ? (() => {
                    const hooks = [];
                    let h = fiber.memoizedState;
                    let n = 0;

                    while (h && n < 20) {
                      hooks.push({
                        index:n++,
                        memoizedState:
                          typeof h.memoizedState === "string"
                            ? h.memoizedState
                            : typeof h.memoizedState === "object"
                              ? "[object]"
                              : h.memoizedState,
                        hasQueue:!!h.queue,
                        queueKeys:h.queue
                          ? Object.keys(h.queue)
                          : []
                      });

                      h = h.next;
                    }

                    return hooks;
                  })()
                : []
            });
          }

          return JSON.stringify({
            inputValue:input.value,
            chain:result
          }, null, 2);
        })()
      `,
      returnByValue:true
    });

    console.log(r?.result?.result?.value);
  } catch(e) {
    console.error("ERROR:",e);
  } finally {
    ws.close();
  }
};

ws.onclose = e =>
  console.log("CDP CLOSED",e.code);

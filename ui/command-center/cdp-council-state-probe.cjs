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
      id:n,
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

          const fiberKey =
            Object.keys(input).find(k =>
              k.startsWith("__reactFiber$")
            );

          let fiber = input[fiberKey];

          while (
            fiber &&
            !(
              fiber.type?.name === "CouncilConsultationSurface"
            )
          ) {
            fiber = fiber.return;
          }

          if (!fiber) {
            return JSON.stringify({
              error:"COUNCIL_FIBER_NOT_FOUND"
            });
          }

          const hooks = [];
          let h = fiber.memoizedState;
          let index = 0;

          while (h && index < 10) {
            let state = h.memoizedState;

            if (index === 2 && state) {
              try {
                state = {
                  rawKeys:Object.keys(state),
                  json:JSON.parse(JSON.stringify(state))
                };
              } catch {
                state = {
                  rawKeys:Object.keys(state),
                  string:String(state)
                };
              }
            }

            hooks.push({
              index,
              state
            });

            h = h.next;
            index++;
          }

          return JSON.stringify({
            component:"CouncilConsultationSurface",
            hooks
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

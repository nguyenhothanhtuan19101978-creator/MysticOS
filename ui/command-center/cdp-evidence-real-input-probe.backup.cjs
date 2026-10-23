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

  if (msg.method === "Runtime.consoleAPICalled") {
    const args = (msg.params.args || []).map(a =>
      a.value ?? a.description ?? ""
    );
    console.log("BROWSER CONSOLE:", msg.params.type, ...args);
  }

  if (msg.method === "Runtime.exceptionThrown") {
    console.log(
      "BROWSER EXCEPTION:",
      JSON.stringify(msg.params.exceptionDetails, null, 2)
    );
  }
};

ws.onerror = err => console.error("CDP ERROR:", err);

ws.onopen = async () => {
  try {
    await cdp("Runtime.enable");

    const initial = await cdp("Runtime.evaluate", {
      expression: `
        (() => {
          const inputs = [...document.querySelectorAll("input")];
          const buttons = [...document.querySelectorAll("button")];

          return JSON.stringify({
            inputValue: inputs[0]?.value ?? null,
            buttons: buttons.map((b,i) => ({
              i,
              text:b.textContent.trim(),
              disabled:b.disabled
            }))
          });
        })()
      `,
      returnByValue: true
    });

    console.log("INITIAL:", initial?.result?.result?.value);

    /*
     * Click EVIDENCE first.
     */
    await cdp("Runtime.evaluate", {
      expression: `
        (() => {
          const buttons = [...document.querySelectorAll("button")];
          buttons[7]?.click();
          return true;
        })()
      `,
      returnByValue: true
    });

    await new Promise(r => setTimeout(r, 700));

    /*
     * Focus the real React-controlled input.
     */
    await cdp("Runtime.evaluate", {
      expression: `
        (() => {
          const input = document.querySelector("input");
          input?.focus();
          input?.select();
          return JSON.stringify({
            value:input?.value ?? null,
            active:
              document.activeElement === input
          });
        })()
      `,
      returnByValue: true
    }).then(r => {
      console.log("FOCUS:", r?.result?.result?.value);
    });

    /*
     * Use actual CDP keyboard semantics:
     * Ctrl+A -> delete -> insertText.
     */
    await cdp("Input.dispatchKeyEvent", {
      type: "keyDown",
      key: "Control",
      code: "ControlLeft",
      windowsVirtualKeyCode: 17
    });

    await cdp("Input.dispatchKeyEvent", {
      type: "keyDown",
      key: "a",
      code: "KeyA",
      windowsVirtualKeyCode: 65
    });

    await cdp("Input.dispatchKeyEvent", {
      type: "keyUp",
      key: "a",
      code: "KeyA",
      windowsVirtualKeyCode: 65
    });

    await cdp("Input.dispatchKeyEvent", {
      type: "keyUp",
      key: "Control",
      code: "ControlLeft",
      windowsVirtualKeyCode: 17
    });

    await cdp("Input.dispatchKeyEvent", {
      type: "keyDown",
      key: "Backspace",
      code: "Backspace",
      windowsVirtualKeyCode: 8
    });

    await cdp("Input.dispatchKeyEvent", {
      type: "keyUp",
      key: "Backspace",
      code: "Backspace",
      windowsVirtualKeyCode: 8
    });

    const question =
  "What evidence does Bi Canh need to provide for Reality Decision Context?";

    await cdp("Input.insertText", {
      text: question
    });

    await new Promise(r => setTimeout(r, 1000));

    const typed = await cdp("Runtime.evaluate", {
      expression: `
        (() => {
          const input = document.querySelector("input");
          return JSON.stringify({
            value:input?.value ?? null,
            active:
              document.activeElement === input
          });
        })()
      `,
      returnByValue: true
    });

    console.log("TYPED:", typed?.result?.result?.value);

    /*
     * Now invoke the real H?i button.
     */
    const ask = await cdp("Runtime.evaluate", {
      expression: `
        (() => {
          const buttons = [...document.querySelectorAll("button")];
          const ask = buttons[8];

          if (!ask) {
            return JSON.stringify({ok:false});
          }

          ask.click();

          return JSON.stringify({
            ok:true,
            text:ask.textContent.trim()
          });
        })()
      `,
      returnByValue: true
    });

    console.log("ASK:", ask?.result?.result?.value);

    await new Promise(r => setTimeout(r, 10000));

    const final = await cdp("Runtime.evaluate", {
      expression: `
        (() => {
          const layer =
            document.querySelector(
              '[data-council-consultation-layer="true"]'
            );

          return JSON.stringify({
            consultation:layer?.innerText ?? null
          });
        })()
      `,
      returnByValue: true
    });

    console.log("FINAL:", final?.result?.result?.value);

    ws.close();

  } catch (err) {
    console.error("PROBE ERROR:", err);
    ws.close();
  }
};

ws.onclose = e =>
  console.log("CDP CLOSED", e.code, e.reason);

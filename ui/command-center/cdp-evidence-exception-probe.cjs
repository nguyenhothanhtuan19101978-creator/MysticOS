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

ws.onerror = err => console.error("CDP ERROR", err);

ws.onopen = async () => {
  try {
    await cdp("Runtime.enable");

    await cdp("Runtime.evaluate", {
      expression: `
        (() => {
          const buttons = [...document.querySelectorAll("button")];
          const inputs = [...document.querySelectorAll("input")];

          const evidence = buttons[7];
          const ask = buttons[8];
          const input = inputs[0];

          return JSON.stringify({
            buttons: buttons.map((b,i) => ({
              i,
              text: b.textContent.trim(),
              disabled: b.disabled
            })),
            input: input?.value ?? null,
            evidenceFound: !!evidence,
            askFound: !!ask
          });
        })()
      `,
      returnByValue: true
    }).then(r => {
      console.log("INITIAL:", r?.result?.result?.value);
    });

    /*
     * Select EVIDENCE.
     */
    await cdp("Runtime.evaluate", {
      expression: `
        (() => {
          const buttons = [...document.querySelectorAll("button")];
          buttons[7]?.click();
          return JSON.stringify({
            clickedEvidence: !!buttons[7]
          });
        })()
      `,
      returnByValue: true
    }).then(r => {
      console.log("EVIDENCE CLICK:", r?.result?.result?.value);
    });

    await new Promise(r => setTimeout(r, 1000));

    /*
     * Force the exact evidence question.
     */
    await cdp("Runtime.evaluate", {
      expression: `
        (() => {
          const input = document.querySelector("input");
          if (!input) return JSON.stringify({ok:false});

          const question =
            "Bí C?nh c?n cung c?p b?ng ch?ng nào d? H?i d?ng dánh giá Reality Decision Context?";

          const setter =
            Object.getOwnPropertyDescriptor(
              HTMLInputElement.prototype,
              "value"
            ).set;

          setter.call(input, question);

          input.dispatchEvent(
            new InputEvent("input", {
              bubbles: true,
              inputType: "insertText",
              data: question
            })
          );

          input.dispatchEvent(
            new Event("change", { bubbles: true })
          );

          return JSON.stringify({
            ok:true,
            value:input.value
          });
        })()
      `,
      returnByValue: true
    }).then(r => {
      console.log("QUESTION:", r?.result?.result?.value);
    });

    await new Promise(r => setTimeout(r, 1000));

    /*
     * Click H?i only after React has had time to process EVIDENCE.
     */
    await cdp("Runtime.evaluate", {
      expression: `
        (() => {
          const buttons = [...document.querySelectorAll("button")];
          const ask = buttons[8];

          if (!ask) return JSON.stringify({ok:false});

          ask.click();

          return JSON.stringify({
            ok:true,
            text:ask.textContent.trim()
          });
        })()
      `,
      returnByValue: true
    }).then(r => {
      console.log("ASK CLICK:", r?.result?.result?.value);
    });

    /*
     * Give async consultation + evidence bundle enough time.
     */
    await new Promise(r => setTimeout(r, 10000));

    const final = await cdp("Runtime.evaluate", {
      expression: `
        (() => {
          const layer =
            document.querySelector(
              '[data-council-consultation-layer="true"]'
            );

          return JSON.stringify({
            bodyText: document.body.innerText,
            consultation: layer?.innerText ?? null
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

ws.onclose = e => {
  console.log("CDP CLOSED", e.code, e.reason);
};

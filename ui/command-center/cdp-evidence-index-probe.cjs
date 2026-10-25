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

ws.onopen = async () => {
  try {
    const before = await cdp("Runtime.evaluate", {
      expression: `
        (() => {
          const inputs = [...document.querySelectorAll("input")];
          const buttons = [...document.querySelectorAll("button")];

          return JSON.stringify({
            inputCount: inputs.length,
            inputValue: inputs[0]?.value ?? null,
            buttonCount: buttons.length,
            buttonTexts: buttons.map((b,i) => ({
              i,
              text: b.textContent.trim(),
              disabled: b.disabled
            }))
          });
        })()
      `,
      returnByValue: true
    });

    console.log("BEFORE:", before?.result?.result?.value);

    const action = await cdp("Runtime.evaluate", {
      expression: `
        (() => {
          const inputs = [...document.querySelectorAll("input")];
          const buttons = [...document.querySelectorAll("button")];

          const input = inputs[0];
          const evidence = buttons[7];
          const ask = buttons[8];

          if (!input || !evidence || !ask) {
            return JSON.stringify({
              ok: false,
              input: !!input,
              evidence: !!evidence,
              ask: !!ask
            });
          }

          evidence.click();

          const question =
            "Bí C?nh c?n cung c?p b?ng ch?ng nào d? H?i d?ng dánh giá Reality Decision Context?";

          const setter =
            Object.getOwnPropertyDescriptor(
              HTMLInputElement.prototype,
              "value"
            ).set;

          setter.call(input, question);

          input.dispatchEvent(
            new Event("input", { bubbles: true })
          );

          input.dispatchEvent(
            new Event("change", { bubbles: true })
          );

          return JSON.stringify({
            ok: true,
            inputValue: input.value,
            evidenceText: evidence.textContent.trim(),
            askText: ask.textContent.trim()
          });
        })()
      `,
      returnByValue: true
    });

    console.log("SETUP:", action?.result?.result?.value);

    await new Promise(r => setTimeout(r, 500));

    const verify = await cdp("Runtime.evaluate", {
      expression: `
        (() => {
          const input = document.querySelector("input");
          return JSON.stringify({
            inputValue: input?.value ?? null
          });
        })()
      `,
      returnByValue: true
    });

    console.log("VERIFY:", verify?.result?.result?.value);

    const ask = await cdp("Runtime.evaluate", {
      expression: `
        (() => {
          const buttons = [...document.querySelectorAll("button")];
          const ask = buttons[8];

          if (!ask) return JSON.stringify({ok:false});

          ask.click();

          return JSON.stringify({
            ok: true,
            text: ask.textContent.trim()
          });
        })()
      `,
      returnByValue: true
    });

    console.log("ASK:", ask?.result?.result?.value);

    await new Promise(r => setTimeout(r, 7000));

    const final = await cdp("Runtime.evaluate", {
      expression: `
        (() => {
          const layer =
            document.querySelector(
              '[data-council-consultation-layer="true"]'
            );

          const inputs = [...document.querySelectorAll("input")];

          return JSON.stringify({
            inputValue: inputs[0]?.value ?? null,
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

ws.onmessage = event => {
  const msg = JSON.parse(event.data);

  if (msg.id && pending.has(msg.id)) {
    const p = pending.get(msg.id);
    pending.delete(msg.id);

    if (msg.error) p.reject(msg.error);
    else p.resolve(msg);
  }
};

ws.onerror = err => console.error("CDP ERROR", err);

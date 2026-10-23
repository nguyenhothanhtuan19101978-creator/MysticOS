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
          const buttons = [...document.querySelectorAll("button")];
          const evidence = buttons.find(b => b.textContent.trim() === "EVIDENCE");
          const ask = buttons.find(b => b.textContent.trim() === "H?i");
          const input = document.querySelector('input[placeholder="H?i Bí C?nh..."]');

          return JSON.stringify({
            input: input?.value ?? null,
            evidence: !!evidence,
            ask: !!ask
          });
        })()
      `,
      returnByValue: true
    });

    console.log("BEFORE:", before?.result?.result?.value);

    await cdp("Runtime.evaluate", {
      expression: `
        (() => {
          const buttons = [...document.querySelectorAll("button")];
          const evidence = buttons.find(b => b.textContent.trim() === "EVIDENCE");
          const ask = buttons.find(b => b.textContent.trim() === "H?i");

          evidence.click();

          return JSON.stringify({
            evidenceClicked: true,
            askExists: !!ask
          });
        })()
      `,
      returnByValue: true
    });

    await new Promise(r => setTimeout(r, 300));

    const afterEvidence = await cdp("Runtime.evaluate", {
      expression: `
        (() => ({
          input: document.querySelector('input[placeholder="H?i Bí C?nh..."]')?.value ?? null,
          buttons: [...document.querySelectorAll("button")].map(b => b.textContent.trim())
        }))()
      `,
      returnByValue: true
    });

    console.log(
      "AFTER_EVIDENCE:",
      JSON.stringify(afterEvidence?.result?.result?.value)
    );

    await cdp("Runtime.evaluate", {
      expression: `
        (() => {
          const ask =
            [...document.querySelectorAll("button")]
              .find(b => b.textContent.trim() === "H?i");

          ask.click();

          return true;
        })()
      `,
      returnByValue: true
    });

    console.log("ASK_CLICKED");

    await new Promise(r => setTimeout(r, 6000));

    const final = await cdp("Runtime.evaluate", {
      expression: `
        (() => {
          const layer =
            document.querySelector(
              '[data-council-consultation-layer="true"]'
            );

          const input =
            document.querySelector(
              'input[placeholder="H?i Bí C?nh..."]'
            );

          return JSON.stringify({
            input: input?.value ?? null,
            consultation: layer?.innerText ?? null
          });
        })()
      `,
      returnByValue: true
    });

    console.log(
      "FINAL:",
      final?.result?.result?.value
    );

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

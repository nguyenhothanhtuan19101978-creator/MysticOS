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
    const step1 = await cdp("Runtime.evaluate", {
      expression: `
        (() => {
          const buttons = [...document.querySelectorAll("button")];
          const evidence = buttons.find(b => b.textContent.trim() === "EVIDENCE");
          const input = document.querySelector('input[placeholder="H?i Bí C?nh..."]');

          if (!evidence || !input) {
            return JSON.stringify({
              ok: false,
              evidence: !!evidence,
              input: !!input
            });
          }

          evidence.click();

          const value =
            "Bí C?nh c?n cung c?p b?ng ch?ng nào d? H?i d?ng dánh giá Reality Decision Context?";

          const setter =
            Object.getOwnPropertyDescriptor(
              HTMLInputElement.prototype,
              "value"
            ).set;

          setter.call(input, value);

          input.dispatchEvent(
            new Event("input", {
              bubbles: true
            })
          );

          input.dispatchEvent(
            new Event("change", {
              bubbles: true
            })
          );

          return JSON.stringify({
            ok: true,
            value: input.value,
            evidenceButton: evidence.textContent.trim()
          });
        })()
      `,
      returnByValue: true
    });

    console.log(
      "BEFORE_ASK:",
      step1?.result?.result?.value
    );

    await new Promise(r => setTimeout(r, 500));

    const step2 = await cdp("Runtime.evaluate", {
      expression: `
        (() => {
          const input =
            document.querySelector('input[placeholder="H?i Bí C?nh..."]');

          return JSON.stringify({
            inputValue: input?.value ?? null
          });
        })()
      `,
      returnByValue: true
    });

    console.log(
      "AFTER_REACT:",
      step2?.result?.result?.value
    );

    const step3 = await cdp("Runtime.evaluate", {
      expression: `
        (() => {
          const ask =
            [...document.querySelectorAll("button")]
              .find(b => b.textContent.trim() === "H?i");

          if (!ask) {
            return JSON.stringify({
              ok: false,
              error: "H?i button not found"
            });
          }

          ask.click();

          return JSON.stringify({
            ok: true
          });
        })()
      `,
      returnByValue: true
    });

    console.log(
      "ASK:",
      step3?.result?.result?.value
    );

    await new Promise(r => setTimeout(r, 5000));

    const final = await cdp("Runtime.evaluate", {
      expression: `
        (() => {
          const layer =
            document.querySelector(
              '[data-council-consultation-layer="true"]'
            );

          return JSON.stringify({
            consultationText: layer?.innerText ?? null,
            bodyText: document.body.innerText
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
    console.error(err);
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

ws.onerror = err => {
  console.error("CDP ERROR", err);
};

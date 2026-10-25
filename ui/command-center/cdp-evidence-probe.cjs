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
    await cdp("Runtime.evaluate", {
      expression: `
        (() => {
          const buttons = [...document.querySelectorAll("button")];
          const evidence = buttons.find(b => b.textContent.trim() === "EVIDENCE");
          const ask = buttons.find(b => b.textContent.trim() === "H?i");
          const input = document.querySelector('input[placeholder="H?i Bí C?nh..."]');

          if (!evidence || !ask || !input) {
            return JSON.stringify({
              ok: false,
              error: "Consultation controls not found",
              buttons: buttons.map(b => b.textContent.trim())
            });
          }

          evidence.click();

          input.value =
            "Bí C?nh c?n cung c?p b?ng ch?ng nào d? H?i d?ng dánh giá Reality Decision Context?";

          input.dispatchEvent(new Event("input", {
            bubbles: true
          }));

          ask.click();

          return JSON.stringify({
            ok: true,
            kindButton: evidence.textContent.trim(),
            question: input.value
          });
        })()
      `,
      returnByValue: true
    });

    await new Promise(r => setTimeout(r, 4000));

    const result = await cdp("Runtime.evaluate", {
      expression: `
        (() => {
          const input =
            document.querySelector('input[placeholder="H?i Bí C?nh..."]');

          const layer =
            document.querySelector('[data-council-consultation-layer="true"]');

          return JSON.stringify({
            ok: true,
            inputValue: input?.value ?? null,
            consultationText: layer?.innerText ?? null,
            bodyText: document.body.innerText
          });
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

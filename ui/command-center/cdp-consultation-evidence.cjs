const w = new WebSocket(process.env.MYSTICOS_WS);

w.onopen = () => {
  const expression = `
    (() => {
      const input = document.querySelector(
        'input[placeholder="Hỏi Bí Cảnh..."]'
      );

      const buttons = [...document.querySelectorAll('button')];

      const evidence = buttons.find(
        b => (b.innerText || '').trim() === 'EVIDENCE'
      );

      const askButton = buttons.find(
        b => (b.innerText || '').trim() === 'Hỏi'
      );

      if (!input || !evidence || !askButton) {
        return JSON.stringify({
          ok: false,
          input: !!input,
          evidence: !!evidence,
          askButton: !!askButton
        });
      }

      evidence.click();

      const question =
        'Bí Cảnh cần cung cấp bằng chứng nào để Hội đồng đánh giá Reality Decision Context?';

      const setter =
        Object.getOwnPropertyDescriptor(
          HTMLInputElement.prototype,
          'value'
        ).set;

      setter.call(input, question);

      input.dispatchEvent(
        new Event('input', {
          bubbles: true
        })
      );

      input.dispatchEvent(
        new Event('change', {
          bubbles: true
        })
      );

      askButton.click();

      return new Promise(resolve => {
        setTimeout(() => {
          resolve(JSON.stringify({
            ok: true,
            value: input.value,
            bodyText: document.body.innerText
          }));
        }, 3000);
      });
    })()
  `;

  w.send(JSON.stringify({
    id: 1,
    method: "Runtime.evaluate",
    params: {
      expression,
      returnByValue: true,
      awaitPromise: true
    }
  }));
};

w.onmessage = event => {
  const msg = JSON.parse(event.data);

  if (msg.id === 1) {
    console.log(
      msg.result?.result?.value ??
      JSON.stringify(msg.result, null, 2)
    );
    w.close();
  }
};

w.onerror = e => console.error("CDP ERROR", e);
w.onclose = e => console.log("CDP CLOSED", e.code);

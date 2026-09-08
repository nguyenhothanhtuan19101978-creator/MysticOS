const ws = new WebSocket(process.env.MYSTICOS_WS);

ws.onopen = () => {
  ws.send(JSON.stringify({
    id: 1,
    method: "Runtime.evaluate",
    params: {
      expression: `
        JSON.stringify({
          url: location.href,
          readyState: document.readyState,
          inputs: [...document.querySelectorAll("input")].map((x,i)=>({
            i,
            type:x.type,
            placeholder:x.placeholder,
            value:x.value,
            rect:x.getBoundingClientRect().toJSON()
          })),
          buttons: [...document.querySelectorAll("button")].map((x,i)=>({
            i,
            text:x.textContent.trim(),
            disabled:x.disabled,
            rect:x.getBoundingClientRect().toJSON()
          })),
          consultation:
            document.querySelector('[data-council-consultation-layer="true"]')?.innerText ?? null
        })
      `,
      returnByValue: true
    }
  }));
};

ws.onmessage = event => {
  const msg = JSON.parse(event.data);
  if (msg.id === 1) {
    console.log(msg.result?.result?.value ?? JSON.stringify(msg,null,2));
    ws.close();
  }
};

ws.onerror = err => console.error("CDP ERROR", err);

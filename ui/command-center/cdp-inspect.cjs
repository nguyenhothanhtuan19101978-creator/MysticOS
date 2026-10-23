const wsUrl = process.env.MYSTICOS_WS;
const w = new WebSocket(wsUrl);

w.onopen = () => {
  const expression = `
    JSON.stringify({
      url: location.href,

      buttons: [...document.querySelectorAll('button')].map((b, i) => ({
        i,
        text: (b.innerText || '').trim(),
        disabled: b.disabled,
        aria: b.getAttribute('aria-label'),
        title: b.getAttribute('title'),
        type: b.type,
        cls: b.className
      })),

      inputs: [...document.querySelectorAll('input,textarea')].map((e, i) => ({
        i,
        tag: e.tagName,
        type: e.type || '',
        placeholder: e.placeholder || '',
        value: e.value || '',
        aria: e.getAttribute('aria-label'),
        name: e.name || '',
        cls: e.className
      })),

      mysticData: [...document.querySelectorAll('*')]
        .flatMap(e => [...e.attributes]
          .filter(a => a.name.startsWith('data-'))
          .map(a => ({
            tag: e.tagName,
            name: a.name,
            value: a.value
          }))
        )
    })
  `;

  w.send(JSON.stringify({
    id: 1,
    method: 'Runtime.evaluate',
    params: {
      expression,
      returnByValue: true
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

w.onerror = err => console.error(err);

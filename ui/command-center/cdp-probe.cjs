const wsUrl = process.env.MYSTICOS_WS;
const w = new WebSocket(wsUrl);

w.onopen = () => {
  const expression = `
    (() => {
      window.__mysticProbe = [];

      const handler = e => {
        window.__mysticProbe.push({
          type: e.type,
          target: (e.target?.innerText || e.target?.value || '').trim(),
          tag: e.target?.tagName || null,
          defaultPrevented: e.defaultPrevented
        });
      };

      ['pointerdown','mousedown','mouseup','click']
        .forEach(type => document.addEventListener(type, handler, true));

      const before = document.body.innerText;

      const button = [...document.querySelectorAll('button')]
        .find(b => (b.innerText || '').trim() === 'HOW');

      if (!button) {
        return JSON.stringify({
          ok: false,
          error: 'HOW button not found'
        });
      }

      button.dispatchEvent(new MouseEvent('click', {
        bubbles: true,
        cancelable: true,
        view: window
      }));

      return new Promise(resolve => {
        setTimeout(() => {
          resolve(JSON.stringify({
            ok: true,
            clicked: 'HOW',
            events: window.__mysticProbe,
            bodyBefore: before,
            bodyAfter: document.body.innerText
          }));
        }, 500);
      });
    })()
  `;

  w.send(JSON.stringify({
    id: 1,
    method: 'Runtime.evaluate',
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

w.onerror = err => console.error('CDP ERROR', err);
w.onclose = e => console.log('CDP CLOSED', e.code);

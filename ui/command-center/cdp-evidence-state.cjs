const wsUrl = process.env.MYSTICOS_WS;
const w = new WebSocket(wsUrl);

w.onopen = () => {
  const expression = `
    (() => {
      const beforeResources =
        performance.getEntriesByType('resource')
          .map(x => x.name);

      const mutations = [];

      const observer = new MutationObserver(records => {
        for (const r of records) {
          mutations.push({
            type: r.type,
            target: r.target?.nodeName || null,
            attribute: r.attributeName || null,
            added: r.addedNodes?.length || 0,
            removed: r.removedNodes?.length || 0,
            text: (r.target?.textContent || '').trim().slice(0, 300)
          });
        }
      });

      observer.observe(document.body, {
        subtree: true,
        childList: true,
        attributes: true,
        characterData: true
      });

      const button = [...document.querySelectorAll('button')]
        .find(b => (b.innerText || '').trim() === 'EVIDENCE');

      if (!button) {
        observer.disconnect();
        return JSON.stringify({
          ok: false,
          error: 'EVIDENCE button not found'
        });
      }

      const beforeText = document.body.innerText;

      button.dispatchEvent(new MouseEvent('click', {
        bubbles: true,
        cancelable: true,
        view: window
      }));

      return new Promise(resolve => {
        setTimeout(() => {
          observer.disconnect();

          const afterResources =
            performance.getEntriesByType('resource')
              .map(x => x.name);

          const newResources =
            afterResources.filter(x => !beforeResources.includes(x));

          resolve(JSON.stringify({
            ok: true,
            clicked: 'EVIDENCE',
            beforeText,
            afterText: document.body.innerText,
            mutationCount: mutations.length,
            mutations: mutations.slice(0, 100),
            newResources
          }));
        }, 1500);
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

w.onerror = err => console.error("CDP ERROR", err);
w.onclose = e => console.log("CDP CLOSED", e.code);

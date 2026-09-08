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

    console.log(
      "BROWSER CONSOLE:",
      msg.params.type,
      ...args
    );
  }

  if (msg.method === "Runtime.exceptionThrown") {
    console.log(
      "BROWSER EXCEPTION:",
      JSON.stringify(msg.params.exceptionDetails, null, 2)
    );
  }
};

ws.onerror = err =>
  console.error("CDP ERROR:", err);


/*
 * Snapshot the currently visible evidence / consultation state.
 *
 * This intentionally observes the real rendered UI rather than
 * calling any production service directly.
 */
async function snapshotEvidenceState(label) {
  try {
    const result = await cdp("Runtime.evaluate", {
      expression: `
        (() => {
          const body =
            document.body?.innerText || "";

          const layer =
            document.querySelector(
              '[data-council-consultation-layer="true"]'
            );

          const layerText =
            layer?.innerText || "";

          const evidenceTerms = [
            "EVIDENCE",
            "Evidence",
            "Grounded",
            "Decision Context",
            "Reality Decision Context",
            "retrieval",
            "Retrieval",
            "finding",
            "Finding",
            "bundle",
            "Bundle",
            "BLOCKED",
            "DAILY_WORK_FAILED",
            "FAILED",
            "SUCCESS",
            "Grounded: YES",
            "Grounded: NO"
          ];

          const matches =
            evidenceTerms.filter(term =>
              body.includes(term)
            );

          return JSON.stringify({
            label: ${JSON.stringify(label)},

            timestamp:
              new Date().toISOString(),

            groundedYes:
              /Grounded:\\s*YES/i.test(body),

            groundedNo:
              /Grounded:\\s*NO/i.test(body),

            matches,

            consultationLayerPresent:
              !!layer,

            consultationText:
              layerText || null,

            bodyTail:
              body.slice(-5000)
          });
        })()
      `,
      returnByValue: true
    });

    console.log(
      "EVIDENCE SNAPSHOT:",
      result?.result?.result?.value ?? null
    );
  } catch (err) {
    console.error(
      "EVIDENCE SNAPSHOT ERROR:",
      err
    );
  }
}


ws.onopen = async () => {
  try {
    /*
     * Enable Runtime console / exception observation.
     */
    await cdp("Runtime.enable");

    /*
     * INITIAL UI STATE
     */
    const initial = await cdp("Runtime.evaluate", {
      expression: `
        (() => {
          const inputs =
            [...document.querySelectorAll("input")];

          const buttons =
            [...document.querySelectorAll("button")];

          return JSON.stringify({
            inputValue:
              inputs[0]?.value ?? null,

            buttons:
              buttons.map((b, i) => ({
                i,
                text:
                  b.textContent.trim(),
                disabled:
                  b.disabled
              }))
          });
        })()
      `,
      returnByValue: true
    });

    console.log(
      "INITIAL:",
      initial?.result?.result?.value
    );


    /*
     * Click EVIDENCE first.
     *
     * This follows the same real UI path as the previous
     * successful probe.
     */
    await cdp("Runtime.evaluate", {
      expression: `
        (() => {
          const buttons =
            [...document.querySelectorAll("button")];

          buttons[7]?.click();

          return true;
        })()
      `,
      returnByValue: true
    });

    await new Promise(r =>
      setTimeout(r, 700)
    );


    /*
     * Focus the real React-controlled input.
     */
    const focus = await cdp("Runtime.evaluate", {
      expression: `
        (() => {
          const input =
            document.querySelector("input");

          input?.focus();
          input?.select();

          return JSON.stringify({
            value:
              input?.value ?? null,

            active:
              document.activeElement === input
          });
        })()
      `,
      returnByValue: true
    });

    console.log(
      "FOCUS:",
      focus?.result?.result?.value
    );


    /*
     * Use actual CDP keyboard semantics:
     *
     * Ctrl+A -> Backspace -> insertText
     *
     * This preserves the real input/event path.
     */

    await cdp("Input.dispatchKeyEvent", {
      type: "keyDown",
      key: "Control",
      code: "ControlLeft",
      windowsVirtualKeyCode: 17
    });

    await cdp("Input.dispatchKeyEvent", {
      type: "keyDown",
      key: "a",
      code: "KeyA",
      windowsVirtualKeyCode: 65
    });

    await cdp("Input.dispatchKeyEvent", {
      type: "keyUp",
      key: "a",
      code: "KeyA",
      windowsVirtualKeyCode: 65
    });

    await cdp("Input.dispatchKeyEvent", {
      type: "keyUp",
      key: "Control",
      code: "ControlLeft",
      windowsVirtualKeyCode: 17
    });

    await cdp("Input.dispatchKeyEvent", {
      type: "keyDown",
      key: "Backspace",
      code: "Backspace",
      windowsVirtualKeyCode: 8
    });

    await cdp("Input.dispatchKeyEvent", {
      type: "keyUp",
      key: "Backspace",
      code: "Backspace",
      windowsVirtualKeyCode: 8
    });


    /*
     * REAL USER QUESTION
     */
    const question =
      "What evidence does Bi Canh need to provide for Reality Decision Context?";


    /*
     * Real browser insertion into the focused input.
     */
    await cdp("Input.insertText", {
      text: question
    });

    await new Promise(r =>
      setTimeout(r, 1000)
    );


    /*
     * Verify the React-controlled input received the text.
     */
    const typed = await cdp("Runtime.evaluate", {
      expression: `
        (() => {
          const input =
            document.querySelector("input");

          return JSON.stringify({
            value:
              input?.value ?? null,

            active:
              document.activeElement === input
          });
        })()
      `,
      returnByValue: true
    });

    console.log(
      "TYPED:",
      typed?.result?.result?.value
    );


    /*
     * Snapshot immediately before ASK.
     */
    await snapshotEvidenceState(
      "before-ask"
    );


    /*
     * Invoke the REAL Hỏi button.
     */
    const ask = await cdp("Runtime.evaluate", {
      expression: `
        (() => {
          const buttons =
            [...document.querySelectorAll("button")];

          const ask =
            buttons[8];

          if (!ask) {
            return JSON.stringify({
              ok: false,
              reason: "ASK_BUTTON_NOT_FOUND"
            });
          }

          ask.click();

          return JSON.stringify({
            ok: true,
            text:
              ask.textContent.trim()
          });
        })()
      `,
      returnByValue: true
    });

    console.log(
      "ASK:",
      ask?.result?.result?.value
    );


    /*
     * =========================================================
     * EVIDENCE OBSERVATION WINDOW
     * =========================================================
     *
     * We deliberately do NOT invoke any production evidence
     * API here.
     *
     * We only observe what the REAL UI renders after ASK.
     */


    /*
     * 0s / immediate
     */
    await snapshotEvidenceState(
      "after-ask-immediate"
    );


    /*
     * +1 second
     */
    await new Promise(r =>
      setTimeout(r, 1000)
    );

    await snapshotEvidenceState(
      "after-ask-1s"
    );


    /*
     * +3 seconds total
     */
    await new Promise(r =>
      setTimeout(r, 2000)
    );

    await snapshotEvidenceState(
      "after-ask-3s"
    );


    /*
     * +6 seconds total
     */
    await new Promise(r =>
      setTimeout(r, 3000)
    );

    await snapshotEvidenceState(
      "after-ask-6s"
    );


    /*
     * =========================================================
     * FINAL STATE
     * =========================================================
     *
     * Keep the original 10-second final observation so we
     * retain compatibility with the previous probe output.
     */
    await new Promise(r =>
      setTimeout(r, 4000)
    );

    const final = await cdp("Runtime.evaluate", {
      expression: `
        (() => {
          const layer =
            document.querySelector(
              '[data-council-consultation-layer="true"]'
            );

          const body =
            document.body?.innerText || "";

          return JSON.stringify({
            consultation:
              layer?.innerText ?? null,

            groundedYes:
              /Grounded:\\s*YES/i.test(body),

            groundedNo:
              /Grounded:\\s*NO/i.test(body),

            bodyTail:
              body.slice(-5000)
          });
        })()
      `,
      returnByValue: true
    });

    console.log(
      "FINAL:",
      final?.result?.result?.value
    );


    /*
     * Close CDP cleanly.
     */
    ws.close();

  } catch (err) {
    console.error(
      "PROBE ERROR:",
      err
    );

    ws.close();
  }
};

ws.onclose = e =>
  console.log(
    "CDP CLOSED",
    e.code,
    e.reason
  );
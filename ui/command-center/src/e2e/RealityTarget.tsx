const rootElement = document.getElementById("root");

if (!rootElement) {
  throw new Error("MysticOS E2E Reality root element not found");
}

rootElement.innerHTML = `
  <main
    data-mysticos-reality-target="true"
    style="
      min-height: 100vh;
      box-sizing: border-box;
      padding: 48px;
      font-family: sans-serif;
      background: #090b16;
      color: white;
    "
  >
    <h1>MysticOS Reality E2E Target</h1>
    <p data-reality-status="ready">REALITY_TARGET_READY</p>
    <section>
      <h2>Reality Inspection Target</h2>
      <p>Browser reality inspection target is mounted.</p>
    </section>
  </main>
`;

export function MysticCommandSpace() {
  return (
    <section
      data-command-space="true"

      style={{
        display: "grid",

        gridTemplateColumns: "repeat(auto-fit,minmax(260px,1fr))",

        gap: "20px",

        width: "100%",
      }}
    >
      <div>Founder Zone</div>

      <div>Runtime Zone</div>

      <div>Intelligence Zone</div>

      <div>Governance Zone</div>

      <div>Evolution Zone</div>

      <div>Strategic Planning Zone</div>
    </section>
  );
}

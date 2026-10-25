import { MysticCommandSpace } from "./MysticCommandSpace";

import { MysticLegacyBridge } from "../surface/MysticLegacyBridge";

interface Props {
  legacy?: React.ReactNode;
}

export function MysticCommandCenter({ legacy }: Props) {
  return (
    <section
      data-command-center="true"

      style={{
        position: "relative",

        width: "100%",

        display: "flex",

        flexDirection: "column",

        gap: "24px",

        padding: "24px",

        boxSizing: "border-box",

        background:
          "linear-gradient(180deg,rgba(10,15,35,.95),rgba(2,4,12,.95))",

        borderRadius: "24px",

        border: "1px solid rgba(120,160,255,.25)",

        color: "#ffffff",
      }}
    >
      <header
        style={{
          textAlign: "center",

          paddingBottom: "12px",
        }}
      >
        <h2
          style={{
            fontSize: "34px",

            letterSpacing: "3px",

            margin: 0,
          }}
        >
          ðŸŒŒ MysticOS Command Center
        </h2>

        <p
          style={{
            opacity: 0.75,
          }}
        >
          Constitution controlled runtime surface
        </p>
      </header>

      <MysticCommandSpace />

      <MysticLegacyBridge enabled={false}>{legacy}</MysticLegacyBridge>
    </section>
  );
}

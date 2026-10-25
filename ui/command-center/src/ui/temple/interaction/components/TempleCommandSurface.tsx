import { useTempleCommand } from "../hooks/useTempleCommand";

interface Props {
  label: string;

  target: string;
}

export function TempleCommandSurface({
  label,

  target,
}: Props) {
  const execute = useTempleCommand();

  return (
    <button
      onClick={() => {
        execute(target);
      }}

      style={{
        padding: "14px 20px",

        borderRadius: "16px",

        background: "rgba(20,30,70,.65)",

        border: "1px solid rgba(160,180,255,.35)",

        color: "#fff",

        cursor: "pointer",
      }}
    >
      {label}
    </button>
  );
}

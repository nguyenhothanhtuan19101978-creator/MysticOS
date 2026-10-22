type Props = {
  data: {
    label: string;
    status: string;
  };
};

export default function SystemNode({ data }: Props) {
  return (
    <div
      style={{
        padding: "10px",
        border: "1px solid #666",
        borderRadius: "8px",
        background: "#1f2937",
        color: "white",
        minWidth: "140px",
      }}
    >
      <strong>{data.label}</strong>

      <div>{data.status}</div>
    </div>
  );
}

type CommandNodeData = {
    label: string;
    status: string;
    type?: string;
};

type Props = {
    data: CommandNodeData;
};

export default function CommandNode({ data }: Props) {

    return (

        <div
            className="command-node"
            style={{
                padding: "12px",
                borderRadius: "10px",
                border: "1px solid #3b82f6",
                background: "#0f172a",
                color: "white",
                minWidth: "180px",
            }}
        >

            <div
                style={{
                    fontWeight: "bold",
                    marginBottom: "6px",
                }}
            >
                {data.label}
            </div>

            <div
                style={{
                    fontSize: "13px",
                    opacity: 0.8,
                }}
            >
                {data.status}
            </div>

        </div>

    );

}
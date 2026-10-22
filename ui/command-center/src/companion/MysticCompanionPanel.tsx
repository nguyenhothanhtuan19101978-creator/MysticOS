import { useState } from "react";

import { CompanionStatus } from "./CompanionState";

import { processCommand } from "./CompanionCommand";

export default function MysticCompanionPanel() {
  const [command, setCommand] = useState("");

  const [response, setResponse] = useState("");

  function execute() {
    const result = processCommand(command);

    setResponse(result);
  }

  return (
    <div>
      <h2>🧠 {CompanionStatus.name}</h2>

      <p>
        Status:
        {CompanionStatus.status}
      </p>

      <p>
        Memory:
        {CompanionStatus.memory}
      </p>

      <p>
        Mode:
        {CompanionStatus.mode}
      </p>

      <input
        value={command}

        onChange={(e) => setCommand(e.target.value)}

        placeholder="Ra lệnh cho Người Thần Bí"
      />

      <button onClick={execute}>Execute</button>

      <h3>{response}</h3>
    </div>
  );
}

import { useState } from "react";

import type {
    FounderCommandType,
} from "../../core/founder/authority/FounderCommand";

import type {
    FounderCommandIntent,
    FounderCommandIntentType,
} from "../../experience/founder-command-surface/command-intent/FounderCommandIntent";

export interface FounderCommandPanelProps {
    onCommandPrepared?: (
        intent: FounderCommandIntent,
    ) => void;
}

const commandTypes: FounderCommandType[] = [
    "QUERY",
    "REQUEST",
    "EXECUTE",
    "EMERGENCY",
];

const intentTypeByCommandType:
    Record<FounderCommandType, FounderCommandIntentType> = {
        QUERY: "DECISION_REQUEST",
        REQUEST: "MISSION_UPDATE",
        EXECUTE: "ASSET_OPERATION",
        EMERGENCY: "DECISION_REQUEST",
    };

export function FounderCommandPanel({
    onCommandPrepared,
}: FounderCommandPanelProps) {
    const [type, setType] =
        useState<FounderCommandType>("REQUEST");

    const [intent, setIntent] =
        useState("");

    const prepareCommand = () => {
        const normalized =
            intent.trim();

        if (!normalized) {
            return;
        }

        const commandIntent:
            FounderCommandIntent = {
                intentId:
                    crypto.randomUUID(),

                type:
                    intentTypeByCommandType[type],

                instruction:
                    normalized,

                createdAt:
                    Date.now(),
            };

        onCommandPrepared?.(
            commandIntent,
        );
    };

    return (
        <section className="founder-panel founder-command-panel">
            <div className="founder-panel-eyebrow">
                FOUNDER COMMAND
            </div>

            <label>
                Command type

                <select
                    value={type}
                    onChange={(event) =>
                        setType(
                            event.target.value as FounderCommandType,
                        )
                    }
                >
                    {commandTypes.map(
                        (commandType) => (
                            <option
                                key={commandType}
                                value={commandType}
                            >
                                {commandType}
                            </option>
                        ),
                    )}
                </select>
            </label>

            <label>
                Founder intent

                <textarea
                    value={intent}
                    onChange={(event) =>
                        setIntent(
                            event.target.value,
                        )
                    }
                    placeholder="Describe the command Founder intends to issue..."
                    rows={5}
                />
            </label>

            <div className="founder-command-actions">
                <button
                    type="button"
                    onClick={prepareCommand}
                    disabled={!intent.trim()}
                >
                    REVIEW COMMAND
                </button>

                <button
                    type="button"
                    onClick={() =>
                        setIntent("")
                    }
                >
                    CLEAR
                </button>
            </div>
        </section>
    );
}

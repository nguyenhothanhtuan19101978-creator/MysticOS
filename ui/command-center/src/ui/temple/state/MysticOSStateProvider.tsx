import type { ReactNode } from "react";
import { MysticOSStateContext } from "./MysticOSStateContext";
import { DEFAULT_MYSTICOS_STATE } from "./MysticOSStateConfig";

interface Props {
    children: ReactNode;
}

export function MysticOSStateProvider({ children }: Props) {
    return (
        <MysticOSStateContext.Provider value={DEFAULT_MYSTICOS_STATE}>
            {children}
        </MysticOSStateContext.Provider>
    );
}

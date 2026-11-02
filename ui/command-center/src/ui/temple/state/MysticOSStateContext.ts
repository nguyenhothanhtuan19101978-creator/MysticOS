import { createContext, useContext } from "react";
import { DEFAULT_MYSTICOS_STATE } from "./MysticOSStateConfig";
import type { MysticOSStateContract } from "../contracts/MysticOSStateContract";

const MysticOSStateContextValue: MysticOSStateContract =
    DEFAULT_MYSTICOS_STATE;

export const MysticOSStateContext =
    createContext<MysticOSStateContract>(MysticOSStateContextValue);

export function useMysticOSState() {
    return useContext(MysticOSStateContext);
}
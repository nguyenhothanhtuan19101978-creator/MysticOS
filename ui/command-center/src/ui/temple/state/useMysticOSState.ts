import { useContext } from "react";
import { Context } from "./MysticOSStateProvider";

export function useMysticOSState() {
  return useContext(Context);
}

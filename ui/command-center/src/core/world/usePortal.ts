import { useMemo } from "react";

import { Portal } from "./Portal";

import { useNavigation } from "../navigation/NavigationContext";

export function usePortal() {

  const {
    navigate
  } = useNavigation();

  return useMemo(

    () => new Portal(navigate),

    [navigate]

  );

}
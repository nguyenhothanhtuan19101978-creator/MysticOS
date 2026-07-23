import {
  Portal
} from "./Portal";


export function usePortal(
  target: string
){

  return new Portal(

    `portal-${target}`,

    target,

    "🚪",

    target

  );

}
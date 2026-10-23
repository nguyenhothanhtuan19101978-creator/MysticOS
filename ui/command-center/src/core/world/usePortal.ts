import {
  Portal
} from "./Portal";


export function createPortal(
  target: string
){

  return new Portal(

    `portal-${target}`,

    target,

    "🚪",

    target

  );

}
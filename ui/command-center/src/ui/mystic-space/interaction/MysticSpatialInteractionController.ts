import type {
  MysticFocusEvent
} from "./MysticFocusEvent";

export class MysticSpatialInteractionController {

  focus(
    event: MysticFocusEvent
  ) {

    console.log(
      "[MysticOS Focus]",
      event
    );

  }

}
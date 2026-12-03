import { useRef, type MouseEvent } from "react";

const holdMs = 500;

/**
 * Handlers that call onLongPress for a press held half a second or a right
 * click. iOS sends no contextmenu event for a held press, so a timer runs
 * beside it, and the click that ends a held press is dropped.
 */
export function useLongPress(onLongPress?: () => void) {
  const timer = useRef<number | undefined>(undefined);
  const held = useRef(false);
  if (!onLongPress) return {};

  const cancel = () => window.clearTimeout(timer.current);
  const fire = () => {
    cancel();
    if (held.current) return;
    held.current = true;
    onLongPress();
  };

  return {
    onPointerDown: () => {
      held.current = false;
      timer.current = window.setTimeout(fire, holdMs);
    },
    onPointerUp: cancel,
    onPointerLeave: cancel,
    onPointerCancel: cancel,
    onContextMenu: (event: MouseEvent) => {
      event.preventDefault();
      fire();
    },
    onClickCapture: (event: MouseEvent) => {
      if (!held.current) return;
      held.current = false;
      event.stopPropagation();
    },
  };
}

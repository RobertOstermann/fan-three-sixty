import { useLayoutEffect, useRef } from "react";

type Point = { x: number; y: number };

const TIMING = { duration: 250, easing: "cubic-bezier(0.2, 0, 0, 1)" };

/**
 * Slides the board's cards to their new places after any change: remember where
 * each was, then after a render play it from there to where it is now.
 *
 * @returns `boardRef` for the (positioned) element around the cards, and
 *   `dropAt`, for a dragged card to start from where it was let go.
 */
export function useCardAnimation() {
  const boardRef = useRef<HTMLDivElement>(null);
  const previous = useRef(new Map<string, Point & { card: HTMLElement }>());
  const dropped = useRef<Point & { id: string }>(null);

  useLayoutEffect(() => {
    const positions: typeof previous.current = new Map();
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    for (const card of boardRef.current?.querySelectorAll<HTMLElement>(
      "[data-order-id]",
    ) ?? []) {
      // Hidden, such as another tab's column on a phone
      if (!card.offsetParent) continue;

      const id = card.dataset["orderId"]!;
      // Offsets ignore scrolling, and any animation still playing
      const to = { x: card.offsetLeft, y: card.offsetTop };
      positions.set(id, { ...to, card });

      let from: Point | undefined = previous.current.get(id);
      // A new element means it changed columns
      const changed = previous.current.get(id)?.card !== card;
      if (changed && dropped.current?.id === id) {
        from = dropped.current;
        dropped.current = null;
      }

      if (reduceMotion || !from || (from.x === to.x && from.y === to.y)) {
        continue;
      }
      card.animate(
        [
          { transform: `translate(${from.x - to.x}px, ${from.y - to.y}px)` },
          { transform: "none" },
        ],
        TIMING,
      );
    }

    previous.current = positions;
  });

  /** Takes the dragged card's position on screen */
  const dropAt = (id: number, rect: { left: number; top: number }) => {
    const board = boardRef.current?.getBoundingClientRect();
    if (!board) return;

    dropped.current = {
      id: String(id),
      x: rect.left - board.left,
      y: rect.top - board.top,
    };
  };

  return { boardRef, dropAt };
}

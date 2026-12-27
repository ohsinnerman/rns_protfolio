/** What the page tells the tiles. Plain values, read once per frame, so changing them never re-renders the page. */
export type Look = "dark" | "light";

export const stage = {
  look: "dark" as Look,
  /** Which kind of business is pointed at on the Websites page. */
  selected: 0,
  /** How much of the booking form is filled in, from 0 to 1. */
  filled: 0,
  /** Set by the scene once it runs. */
  wake: () => {},
};

export function tellTiles(change: Partial<Pick<typeof stage, "look" | "selected" | "filled">>) {
  Object.assign(stage, change);
  stage.wake();
}

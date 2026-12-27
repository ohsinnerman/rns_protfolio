/**
 * Which picture the tiles make in each open section, and where it sits.
 * A section takes part by carrying data-pose="name". x and y are parts of the window, size is in pixels.
 */
import type { PictureName } from "./pictures";
import { stage } from "./stage";

export type Pose = { picture: PictureName; x: number; y: number; size: number; yaw: number; pitch: number; built: number };
export type View = { W: number; H: number; wide: boolean; box: DOMRect };

export const KINDS: PictureName[] = ["travel", "food", "school", "clinic", "store", "gear"];
export const ease = (t: number) => { const k = Math.min(1, Math.max(0, t)); return k * k * (3 - 2 * k); };

/** How far a tall section has been scrolled through, from 0 to 1. */
const through = ({ box, H }: View) => Math.min(1, Math.max(0, -box.top / Math.max(1, box.height - H)));
export const kindInView = (view: View) => Math.min(5, Math.floor(through(view) * 6));

const { min } = Math;
type Place = Omit<Pose, "picture" | "built">;
const pose = (view: View, picture: PictureName, computer: Place, phone: Place, built = 1): Pose => ({ picture, built, ...(view.wide ? computer : phone) });

export const POSES: Record<string, (view: View) => Pose> = {
  hero: (v) => pose(v, "rain", { x: 0.6, y: 0.885, size: min(v.W * 0.37, v.H * 0.66), yaw: -0.34, pitch: 0.4 }, { x: 0.52, y: 0.84, size: min(v.W * 0.46, v.H * 0.32), yaw: -0.34, pitch: 0.6 }),
  kinds: (v) => pose(v, KINDS[kindInView(v)]!, { x: 0.7, y: 0.53, size: min(v.W * 0.225, v.H * 0.42), yaw: -0.34, pitch: 0.1 }, { x: 0.5, y: 0.37, size: min(v.W * 0.38, v.H * 0.2), yaw: -0.26, pitch: 0.1 }),
  list: (v) => pose(v, KINDS[stage.selected] ?? "travel", { x: 0.73, y: 0.53, size: min(v.W * 0.22, v.H * 0.4), yaw: -0.34, pitch: 0.1 }, { x: 0.5, y: 0.28, size: min(v.W * 0.36, v.H * 0.17), yaw: -0.26, pitch: 0.1 }),
  steps: (v) => {
    const p = through(v);
    return pose(v, "stairs", { x: 0.71, y: 0.53, size: min(v.W * 0.23, v.H * 0.46), yaw: -0.42, pitch: 0.16 }, { x: 0.5, y: 0.32, size: min(v.W * 0.38, v.H * 0.24), yaw: -0.36, pitch: 0.16 }, v.wide ? 0.56 + 0.44 * ease(p * 1.08) : 1);
  },
  name: (v) => pose(v, "name", { x: 0.655, y: 0.3, size: min(v.W * 0.235, v.H * 0.38), yaw: -0.26, pitch: 0.12 }, { x: 0.5, y: 0.31, size: min(v.W * 0.31, v.H * 0.3), yaw: -0.24, pitch: 0.12 }),
  book: (v) => pose(v, "month", { x: 0.24, y: 0.76, size: min(v.W * 0.18, v.H * 0.25), yaw: 0.3, pitch: 0.14 }, { x: 0.86, y: 122 / v.H, size: min(v.W * 0.1, 60), yaw: 0.3, pitch: 0.14 }, 0.48 + 0.52 * stage.filled),
  close: (v) => pose(v, "rain", { x: 0.55, y: 0.8, size: min(v.W * 0.44, v.H * 0.8), yaw: 0.42, pitch: 0.56 }, { x: 0.5, y: 0.8, size: min(v.W * 0.5, v.H * 0.4), yaw: 0.42, pitch: 0.7 }),
};

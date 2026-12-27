/**
 * Draws the tiles behind the page.
 *
 * Kept light for phones:
 * - it stops completely when only solid sections are on screen, or when the tab is hidden
 * - pictures are made the first time they are needed
 * - slow movement runs at 30 frames a second on touch screens
 * - sharpness drops by itself when frames take too long
 */
import { COUNT, GROWS, makePicture, PITCH, type PictureName } from "./pictures";
import { ease, POSES, type Pose, type View } from "./poses";
import { FRAGMENT, VERTEX } from "./shaders";
import { stage, type Look } from "./stage";

const COLOURS: Record<Look, { ground: string; shade: string; tiles: string[] }> = {
  dark: { ground: "#0a1250", shade: "#04062a", tiles: ["#f4f1ff", "#1d2fb8", "#2a44e6", "#ff4a3d", "#8fb4ff", "#f4f1ff"] },
  light: { ground: "#ffffff", shade: "#0a1250", tiles: ["#dbe4ff", "#0a1250", "#2a44e6", "#ff4a3d", "#7ea4ff", "#0a1250"] },
};
const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const MOVING = ["x", "y", "size", "yaw", "pitch", "built"] as const;

/** Starts drawing and returns a function that stops it. Returns null where WebGL 2 is missing. */
export function startTiles(canvas: HTMLCanvasElement): (() => void) | null {
  const touch = matchMedia("(pointer: coarse)").matches;
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const gl = canvas.getContext("webgl2", { antialias: true, alpha: true, powerPreference: touch ? "default" : "high-performance" });
  if (!gl) return null;

  const stop = new AbortController();
  const listen = { signal: stop.signal, passive: true };

  // ---------- program and buffers ----------
  const program = gl.createProgram()!;
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.CULL_FACE);

  const places = new Map<string, WebGLUniformLocation | null>();
  const at = (name: string) => { if (!places.has(name)) places.set(name, gl.getUniformLocation(program, name)); return places.get(name)!; };
  const set = (name: string, value: number) => gl.uniform1f(at(name), value);
  const buffer = (data: Float32Array<ArrayBuffer>) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW); return b; };
  const attribute = (slot: number, length: number, stride: number, offset: number, perTile: boolean) => {
    gl.enableVertexAttribArray(slot);
    gl.vertexAttribPointer(slot, length, gl.FLOAT, false, stride, offset);
    gl.vertexAttribDivisor(slot, perTile ? 1 : 0);
  };

  gl.bindVertexArray(gl.createVertexArray());
  const box: number[] = [];
  for (let axis = 0; axis < 3; axis++)
    for (const side of [1, -1])
      for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]] as const) {
        const point = [0, 0, 0], normal = [0, 0, 0];
        point[axis] = side;
        point[(axis + 1) % 3] = i * side;
        point[(axis + 2) % 3] = j;
        normal[axis] = side;
        box.push(...point, ...normal);
      }
  buffer(new Float32Array(box));
  attribute(0, 3, 24, 0, false);
  attribute(1, 3, 24, 12, false);
  let seed = 11;
  buffer(Float32Array.from({ length: COUNT }, () => (seed = (seed * 16807) % 2147483647) / 2147483647));
  attribute(2, 1, 4, 0, true);

  const made = new Map<PictureName, { buffer: WebGLBuffer; used: number }>();
  const picture = (name: PictureName) => {
    let found = made.get(name);
    if (!found) {
      const { data, used } = makePicture(name);
      made.set(name, (found = { buffer: buffer(data), used }));
    }
    return found;
  };
  const show = (slot: number, name: PictureName) => {
    gl.bindBuffer(gl.ARRAY_BUFFER, picture(name).buffer);
    attribute(slot, 4, 24, 0, true);
    attribute(slot + 1, 2, 24, 16, true);
  };

  // ---------- size and sharpness ----------
  let sharpness = Math.min(devicePixelRatio || 1, touch ? 1.5 : 1.75);
  let width = 0, height = 0;
  const resize = () => {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = Math.round(width * sharpness);
    canvas.height = Math.round(height * sharpness);
    wake();
  };

  // ---------- movement ----------
  let from: PictureName = "rain", to: PictureName = "rain", change = 1;
  let now: Pose | null = null, before = "", dirty = true, running = 0, last = 0, drawn = 0, colourOf: Look | "" = "";
  let turn = 0, speed = 0, drag: number | null = null, finger: [number, number] | null = null, push = 0;
  let slow = 0;

  function wake() {
    dirty = true;
    if (!running && !document.hidden) running = requestAnimationFrame(frame);
  }

  function frame(time: number) {
    running = 0;
    const W = innerWidth, H = innerHeight, wide = W >= 900;
    const open = [...document.querySelectorAll<HTMLElement>("main [data-pose]")]
      .map((el) => ({ name: el.dataset.pose!, box: el.getBoundingClientRect() }))
      .filter(({ box }) => box.bottom > 1 && box.top < H - 1);

    const first = open[0], second = open[open.length - 1];
    if (!first || !second) {
      // only solid sections on screen: hide and wait for the next scroll
      canvas.style.visibility = "hidden";
      now = null;
      return;
    }
    // slow movement does not need 60 frames a second on a phone
    const busy = change < 1 || drag !== null || Math.abs(speed) > 0.001 || dirty;
    if (touch && !busy && time - drawn < 30) { running = requestAnimationFrame(frame); return; }

    const gap = time - last, dt = Math.min(0.05, gap / 1000 || 0.016);
    last = drawn = time;
    if (busy && gap > 34 && gap < 250) slow++; else if (slow > 0) slow -= 0.25;
    if (slow > 14 && sharpness > 1) { sharpness = Math.max(1, sharpness - 0.25); slow = 0; resize(); }

    const view = (box: DOMRect): View => ({ W, H, wide, box });
    const goal = POSES[first.name]!(view(first.box));
    let key = location.pathname + first.name;
    if (second !== first) {
      const next = POSES[second.name]!(view(second.box)), k = ease((1 - second.box.top / H) * 1.02);
      for (const part of MOVING) goal[part] = mix(goal[part], next[part], k);
      if (k > 0.5) goal.picture = next.picture;
      key = location.pathname + "between";
    }
    // the picture leaves the screen together with its section
    goal.y += first.box.top > 0 ? first.box.top / H : second.box.bottom < H ? (second.box.bottom - H) / H : 0;

    const samePage = before.startsWith(location.pathname);
    if (!now || calm.matches) now = { ...goal };
    else {
      const rate = 1 - Math.exp(-dt * (samePage ? 10 : 5));
      for (const part of MOVING) now[part] = mix(now[part], goal[part], part === "y" && samePage && Math.abs(goal.y - now.y) > 0.02 ? Math.max(rate, 0.5) : rate);
      now.picture = goal.picture;
    }
    before = key;
    canvas.style.visibility = "visible";

    if (!colourOf) from = to = now.picture;
    if (now.picture !== to) {
      if (calm.matches) { from = to = now.picture; change = 1; }
      else if (now.picture === from) { [from, to] = [to, from]; change = 1 - change; }
      else if (change > 0.62) { from = to; to = now.picture; change = 0; }
    }
    change = Math.min(1, change + dt / 1.1);
    if (drag === null) { turn += speed; speed *= 0.94; turn *= 1 - dt * 0.12; }
    push = mix(push, finger ? 1 : 0, 0.1);

    draw(now, calm.matches ? 3 : time / 1000, W, H);
    dirty = false;
    if (!running && (!calm.matches || change < 1)) running = requestAnimationFrame(frame);
  }

  function draw(pose: Pose, clock: number, W: number, H: number) {
    if (!gl) return;
    if (colourOf !== stage.look) {
      const c = COLOURS[(colourOf = stage.look)];
      gl.uniform3fv(at("palette"), c.tiles.flatMap(rgb));
      gl.uniform3fv(at("ground"), rgb(c.ground));
      gl.uniform3fv(at("shade"), rgb(c.shade));
    }
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    show(3, from);
    show(5, to);
    const count = (name: PictureName) => (GROWS(name) ? picture(name).used * pose.built : COUNT);
    set("fromCount", count(from));
    set("toCount", count(to));
    set("fromFlat", from === "rain" ? 1 : 0);
    set("toFlat", to === "rain" ? 1 : 0);
    set("change", change);
    set("clock", clock);
    set("size", pose.size);
    set("yaw", pose.yaw + turn + (calm.matches ? 0 : Math.sin(clock * 0.4) * 0.1));
    set("pitch", pose.pitch);
    set("pitchOfTiles", PITCH);
    set("push", push);
    gl.uniform2f(at("screen"), width, height);
    gl.uniform2f(at("centre"), pose.x * W, pose.y * H);
    if (finger) gl.uniform2f(at("finger"), ...finger);
    gl.drawArraysInstanced(gl.TRIANGLES, 0, 36, COUNT);
  }

  // ---------- events ----------
  const over = (event: PointerEvent, selector: string) => event.target instanceof Element && event.target.closest(selector);
  addEventListener("scroll", wake, listen);
  addEventListener("visibilitychange", wake, listen);
  calm.addEventListener("change", wake, listen);
  addEventListener("pointerdown", (e) => { if (over(e, "[data-turn]") && !over(e, "a,button")) { drag = e.clientX; wake(); } }, listen);
  addEventListener("pointermove", (e) => {
    finger = e.pointerType === "mouse" && over(e, "[data-turn]") && !over(e, "a,button") ? [e.clientX, e.clientY] : null;
    if (drag !== null) { speed = (e.clientX - drag) * 0.0065; turn += speed; drag = e.clientX; }
  }, listen);
  for (const end of ["pointerup", "pointercancel"] as const) addEventListener(end, () => { drag = null; }, listen);
  // a lost graphics context (common when a phone switches apps) comes back as a fresh start
  canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); stop.abort(); cancelAnimationFrame(running); }, { signal: stop.signal });

  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  stop.signal.addEventListener("abort", () => observer.disconnect());
  stage.wake = wake;
  resize();

  return () => {
    stop.abort();
    cancelAnimationFrame(running);
    stage.wake = () => {};
  };
}

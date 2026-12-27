/** Makes a screenshot small enough to load fast on a phone. Very long pages are cut at the bottom. */
export async function shrink(file: File): Promise<Blob> {
  const picture = await createImageBitmap(file).catch(() => { throw new Error("That file could not be read as a picture."); });
  for (const [width, quality] of [[1280, 0.82], [1000, 0.75], [800, 0.7]] as const) {
    const scale = Math.min(1, width / picture.width);
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(picture.width * scale);
    canvas.height = Math.round(Math.min(picture.height * scale, canvas.width * 3));
    canvas.getContext("2d")!.drawImage(picture, 0, 0, canvas.width, Math.round(picture.height * scale));
    // Safari cannot write WebP and falls back to PNG, so ask it for JPEG instead
    const webp = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/webp", quality));
    const blob = webp?.type === "image/webp" ? webp : await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/jpeg", quality));
    if (blob && blob.size < 1_200_000) return blob;
  }
  throw new Error("That picture is too large. Try a smaller one.");
}

import sharp from "sharp";
export const maxImageBytes = 5 * 1024 * 1024;
export async function prepareImage(file: File) {
  if (!file.size || file.size > maxImageBytes) return null;
  const bytes = Buffer.from(await file.arrayBuffer());
  const mime = bytes.subarray(0, 8).equals(Buffer.from("89504e470d0a1a0a", "hex"))
    ? "image/png"
    : bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255
      ? "image/jpeg"
      : bytes.toString("ascii", 0, 4) === "RIFF" && bytes.toString("ascii", 8, 12) === "WEBP"
        ? "image/webp"
        : null;
  if (mime !== file.type) return null;
  try {
    const image = sharp(bytes, { limitInputPixels: 25000000, failOn: "warning" });
    const meta = await image.metadata();
    if ((meta.pages ?? 1) !== 1 || mime !== `image/${meta.format}`) return null;
    return await image
      .rotate()
      .resize(2048, 2048, { fit: "inside", withoutEnlargement: true })
      .webp({ quality: 84 })
      .toBuffer();
  } catch {
    return null;
  }
}

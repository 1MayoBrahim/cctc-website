import sharp from "sharp";
import { expect, it } from "vitest";
import { maxImageBytes, prepareImage } from "./media-image";
it("strips metadata and limits dimensions", async () => {
  const bytes = await sharp({
    create: { width: 2200, height: 100, channels: 3, background: "red" },
  })
    .jpeg()
    .withMetadata()
    .toBuffer();
  const file = new File([new Uint8Array(bytes)], "photo.jpg", { type: "image/jpeg" });
  const image = await prepareImage(file);
  if (!image) throw Error("no image");
  const meta = await sharp(image).metadata();
  expect(meta.format).toBe("webp");
  expect(meta.width).toBe(2048);
  expect(meta.exif).toBeUndefined();
});
it("rejects mislabeled, oversized and broken uploads", async () => {
  for (const bytes of [
    "<svg/>",
    new Uint8Array(maxImageBytes + 1),
    new Uint8Array([255, 216, 255]),
  ]) {
    expect(await prepareImage(new File([bytes], "image.jpg", { type: "image/jpeg" }))).toBeNull();
  }
});

import assert from "node:assert/strict";
import test from "node:test";
import { revealHeroMedia } from "../src/lib/hero-media";

test("already cached images reveal without another load event", () => {
  const media = Object.assign(new EventTarget(), { complete: true }) as unknown as HTMLImageElement;
  let reveals = 0;
  const cleanup = revealHeroMedia(media, () => reveals++);
  assert.equal(reveals, 1);
  media.dispatchEvent(new Event("load"));
  assert.equal(reveals, 1);
  cleanup();
});
test("already buffered videos reveal without another loadeddata event", () => {
  const media = Object.assign(new EventTarget(), { readyState: 2 }) as unknown as HTMLVideoElement;
  let reveals = 0;
  const cleanup = revealHeroMedia(media, () => reveals++);
  assert.equal(reveals, 1);
  cleanup();
});
test("stalled media cannot block the hero indefinitely", async () => {
  const media = Object.assign(new EventTarget(), { complete: false }) as unknown as HTMLImageElement;
  let reveals = 0;
  const cleanup = revealHeroMedia(media, () => reveals++, 10);
  await new Promise(resolve => setTimeout(resolve, 30));
  assert.equal(reveals, 1);
  media.dispatchEvent(new Event("load"));
  assert.equal(reveals, 1);
  cleanup();
});
test("failed media reveals content and unmount cancels waiting", async () => {
  const media = Object.assign(new EventTarget(), { complete: false }) as unknown as HTMLImageElement;
  let reveals = 0;
  const cleanup = revealHeroMedia(media, () => reveals++, 10);
  media.dispatchEvent(new Event("error"));
  assert.equal(reveals, 1);
  cleanup();
  const cancel = revealHeroMedia(media, () => reveals++, 10);
  cancel();
  await new Promise(resolve => setTimeout(resolve, 30));
  assert.equal(reveals, 1);
});

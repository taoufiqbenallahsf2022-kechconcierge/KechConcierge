// Media events may fire before hydration, or never arrive on a stalled connection.
export function revealHeroMedia(
  media: HTMLImageElement | HTMLVideoElement | null,
  reveal: () => void,
  maxWaitMs = 4000,
) {
  let finished = false;
  const finish = () => {
    if (finished) return;
    finished = true;
    clearTimeout(timer);
    reveal();
  };
  const timer = setTimeout(finish, maxWaitMs);
  const events = ["load", "error", "loadeddata", "canplay"];
  events.forEach(event => media?.addEventListener(event, finish));
  if (media && (("complete" in media && media.complete) ||
      ("readyState" in media && media.readyState >= 2))) finish();
  return () => {
    finished = true;
    clearTimeout(timer);
    events.forEach(event => media?.removeEventListener(event, finish));
  };
}

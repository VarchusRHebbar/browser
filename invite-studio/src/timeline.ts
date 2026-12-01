export const FPS = 30;
export const WIDTH = 1080;
export const HEIGHT = 1920;

/** Videos are stretched/squeezed to land between these lengths. */
export const MIN_SECONDS = 32;
export const MAX_SECONDS = 40;

export type SceneSpec<K extends string = string> = { id: K; frames: number };
export type ScheduledScene<K extends string = string> = SceneSpec<K> & { from: number };

/**
 * Takes the ideal length of each scene and the cross-transition length,
 * scales the scenes so the total video lands between MIN and MAX seconds,
 * and returns the final per-scene durations plus total length.
 */
export const buildTimeline = <K extends string>(
  scenes: SceneSpec<K>[],
  transitionFrames: number,
): { scenes: ScheduledScene<K>[]; total: number; transitionFrames: number } => {
  const overlap = transitionFrames * Math.max(0, scenes.length - 1);
  const raw = scenes.reduce((a, s) => a + s.frames, 0) - overlap;
  const target = Math.min(Math.max(raw, MIN_SECONDS * FPS), MAX_SECONDS * FPS);
  const factor = (target + overlap) / (raw + overlap);

  let from = 0;
  const scheduled = scenes.map((s) => {
    const frames = Math.round(s.frames * factor);
    const out = { ...s, frames, from };
    from += frames - transitionFrames;
    return out;
  });
  const total = from + transitionFrames;
  return { scenes: scheduled, total, transitionFrames };
};

/** Frame of the 1080x1080 thumbnail composition exported as PNG (animations settled). */
export const THUMBNAIL_FRAME = 75;

/**
 * Render one customer order.
 *
 *   npm run render -- orders/ananya-rahul.json
 *
 * Produces:
 *   out/ananya-rahul.mp4        1080x1920 H.264/AAC, ready for WhatsApp & Instagram Reels
 *   out/ananya-rahul-thumb.png  1080x1080 names-scene preview for WhatsApp
 */
import path from "node:path";
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { bundle } from "@remotion/bundler";
import { renderMedia, renderStill, selectComposition } from "@remotion/renderer";
import { templateSchemas, TEMPLATE_NAMES, TemplateName } from "../src/schemas";
import { THUMBNAIL_FRAME } from "../src/timeline";
import { BROWSER_EXECUTABLE, CHROME_MODE } from "./browser";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

type Order = { template: TemplateName; details: Record<string, unknown> };

const fail = (msg: string): never => {
  console.error(`\n✖ ${msg}\n`);
  process.exit(1);
};

export const loadOrder = (file: string) => {
  const abs = path.resolve(process.cwd(), file);
  if (!existsSync(abs)) fail(`Order file not found: ${file}`);
  let order: Order;
  try {
    order = JSON.parse(readFileSync(abs, "utf8"));
  } catch (e) {
    return fail(`${file} is not valid JSON: ${(e as Error).message}`);
  }
  if (!TEMPLATE_NAMES.includes(order.template)) {
    fail(`"template" must be one of: ${TEMPLATE_NAMES.join(", ")} (got ${JSON.stringify(order.template)})`);
  }
  const parsed = templateSchemas[order.template].safeParse(order.details ?? {});
  if (!parsed.success) {
    const issues = parsed.error.issues.map((i) => `  • details.${i.path.join(".")}: ${i.message}`).join("\n");
    fail(`${file} has problems:\n${issues}`);
  }
  const props = parsed.data as Record<string, unknown>;
  for (const key of ["photo", "music"] as const) {
    const v = props[key];
    if (typeof v === "string" && v.trim() && !existsSync(path.join(ROOT, "public", v))) {
      fail(`details.${key}: "${v}" not found. Put the file in invite-studio/public/${v}`);
    }
  }
  return { template: order.template, props, name: path.basename(abs, ".json") };
};

let bundlePromise: Promise<string> | null = null;
const getBundle = () => {
  bundlePromise ??= bundle({ entryPoint: path.join(ROOT, "src/index.ts"), publicDir: path.join(ROOT, "public") });
  return bundlePromise;
};

export const renderOrder = async (file: string) => {
  const { template, props, name } = loadOrder(file);
  const outDir = path.join(ROOT, "out");
  mkdirSync(outDir, { recursive: true });
  const serveUrl = await getBundle();
  const browserExecutable = BROWSER_EXECUTABLE;
  const chromeMode = CHROME_MODE;

  console.log(`\n▶ ${name}  (${template})`);
  const video = await selectComposition({ serveUrl, id: template, inputProps: props, browserExecutable, chromeMode });
  const mp4 = path.join(outDir, `${name}.mp4`);
  let last = -1;
  await renderMedia({
    serveUrl,
    composition: video,
    inputProps: props,
    codec: "h264",
    audioCodec: "aac",
    pixelFormat: "yuv420p",
    crf: 20,
    imageFormat: "jpeg",
    jpegQuality: 92,
    outputLocation: mp4,
    browserExecutable,
    chromeMode,
    onProgress: ({ progress }) => {
      const pct = Math.floor(progress * 100);
      if (pct % 10 === 0 && pct !== last) {
        last = pct;
        process.stdout.write(`  video ${pct}%\n`);
      }
    },
  });
  console.log(`  ✔ ${path.relative(ROOT, mp4)}  (${(video.durationInFrames / video.fps).toFixed(1)}s)`);

  const thumb = await selectComposition({ serveUrl, id: `${template}Thumbnail`, inputProps: props, browserExecutable, chromeMode });
  const png = path.join(outDir, `${name}-thumb.png`);
  await renderStill({ serveUrl, composition: thumb, inputProps: props, frame: THUMBNAIL_FRAME, output: png, imageFormat: "png", browserExecutable, chromeMode });
  console.log(`  ✔ ${path.relative(ROOT, png)}`);
  return { mp4, png };
};

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const files = process.argv.slice(2);
  if (files.length === 0) fail("Usage: npm run render -- orders/<order>.json");
  for (const f of files) await renderOrder(f);
}

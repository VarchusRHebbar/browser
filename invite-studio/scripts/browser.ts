import { existsSync, readdirSync } from "node:fs";
import path from "node:path";

/**
 * Optional: point Remotion at an already-installed Chrome/Chromium.
 *   REMOTION_BROWSER=/path/to/chrome npm run render -- orders/x.json
 * If nothing is set or found, Remotion downloads its own browser automatically
 * (this is what happens on a normal Windows/Mac/Linux machine).
 */
const findPlaywrightChromium = (): string | null => {
  const base = "/opt/pw-browsers";
  if (!existsSync(base)) return null;
  for (const dir of readdirSync(base).filter((d) => /^chromium-\d+$/.test(d))) {
    const exe = path.join(base, dir, "chrome-linux64", "chrome");
    if (existsSync(exe)) return exe;
  }
  return null;
};

const candidate = process.env.REMOTION_BROWSER || findPlaywrightChromium();

export const BROWSER_EXECUTABLE: string | null = candidate && existsSync(candidate) ? candidate : null;

/** A full Chrome/Chromium needs "chrome-for-testing" mode; Remotion's own download uses "headless-shell". */
export const CHROME_MODE: "chrome-for-testing" | "headless-shell" = BROWSER_EXECUTABLE ? "chrome-for-testing" : "headless-shell";

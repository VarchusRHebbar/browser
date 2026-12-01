import { Config } from "@remotion/cli/config";
import { existsSync } from "node:fs";
import { BROWSER_EXECUTABLE, CHROME_MODE } from "./scripts/browser";

Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);
Config.setCodec("h264");
Config.setPixelFormat("yuv420p");

// Use a locally installed Chrome if one is configured/available (REMOTION_BROWSER),
// otherwise Remotion downloads its own on first run.
if (BROWSER_EXECUTABLE && existsSync(BROWSER_EXECUTABLE)) {
  Config.setBrowserExecutable(BROWSER_EXECUTABLE);
  Config.setChromeMode(CHROME_MODE);
}

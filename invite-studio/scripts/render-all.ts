/** Render every order in /orders:  npm run render:all */
import path from "node:path";
import { readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { renderOrder } from "./render-order";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const files = readdirSync(path.join(ROOT, "orders")).filter((f) => f.endsWith(".json")).sort();
for (const f of files) await renderOrder(path.join(ROOT, "orders", f));
console.log(`\nDone: ${files.length} order(s) rendered to out/`);

import { loadFont as loadCinzel } from "@remotion/google-fonts/Cinzel";
import { loadFont as loadCormorant } from "@remotion/google-fonts/CormorantGaramond";
import { loadFont as loadGreatVibes } from "@remotion/google-fonts/GreatVibes";
import { loadFont as loadPlayfair } from "@remotion/google-fonts/PlayfairDisplay";
import { loadFont as loadAllura } from "@remotion/google-fonts/Allura";
import { loadFont as loadFredoka } from "@remotion/google-fonts/Fredoka";
import { loadFont as loadPacifico } from "@remotion/google-fonts/Pacifico";
import { loadFont as loadNotoKannada } from "@remotion/google-fonts/NotoSansKannada";
import { loadFont as loadNotoDevanagari } from "@remotion/google-fonts/NotoSansDevanagari";

// Indian-language fallbacks. These are appended to every font stack so that
// Kannada (ಕನ್ನಡ) and Hindi/Sanskrit (हिन्दी) text renders correctly in any template.
const kannada = loadNotoKannada("normal", {
  weights: ["400", "600", "700"],
  subsets: ["kannada", "latin"],
}).fontFamily;
const devanagari = loadNotoDevanagari("normal", {
  weights: ["400", "600", "700"],
  subsets: ["devanagari", "latin"],
}).fontFamily;

const indic = `"${kannada}", "${devanagari}"`;

const cinzel = loadCinzel("normal", { weights: ["400", "700"], subsets: ["latin"] }).fontFamily;
const cormorant = loadCormorant("normal", { weights: ["400", "500", "600"], subsets: ["latin"] }).fontFamily;
const cormorantItalic = loadCormorant("italic", { weights: ["400", "500"], subsets: ["latin"] }).fontFamily;
const greatVibes = loadGreatVibes("normal", { weights: ["400"], subsets: ["latin"] }).fontFamily;
const playfair = loadPlayfair("normal", { weights: ["400", "500", "600"], subsets: ["latin"] }).fontFamily;
const allura = loadAllura("normal", { weights: ["400"], subsets: ["latin"] }).fontFamily;
const fredoka = loadFredoka("normal", { weights: ["400", "500", "600", "700"], subsets: ["latin"] }).fontFamily;
const pacifico = loadPacifico("normal", { weights: ["400"], subsets: ["latin"] }).fontFamily;

const stack = (family: string, generic: string) => `"${family}", ${indic}, ${generic}`;

export const fonts = {
  // Traditional
  display: stack(cinzel, "serif"),
  body: stack(cormorant, "serif"),
  bodyItalic: stack(cormorantItalic, "serif"),
  script: stack(greatVibes, "cursive"),
  // Modern
  serif: stack(playfair, "serif"),
  modernScript: stack(allura, "cursive"),
  // Birthday
  fun: stack(fredoka, "sans-serif"),
  funScript: stack(pacifico, "cursive"),
  // Devanagari-first stack (for ॐ and Sanskrit blessings)
  devanagari: `"${devanagari}", "${kannada}", serif`,
};

# Invite Studio · Vachu Studio

Vertical (1080×1920, 30 fps, 32–40 s) invitation videos for weddings and birthdays, made with
[Remotion](https://remotion.dev). Change one JSON file with the customer's details, run one command, and you get:

- `out/<order>.mp4`: H.264 + AAC, ready for WhatsApp and Instagram Reels
- `out/<order>-thumb.png`: 1080×1080 names-scene preview for WhatsApp

## First-time setup

```bash
cd invite-studio
npm install
npx remotion studio      # opens the live editor at http://localhost:3000
```

## Make a new order in 3 steps

1. **Copy a sample order** from `orders/` and rename it after the customer:
   ```bash
   cp orders/ananya-rahul.json orders/kavya-nikhil.json
   ```
2. **Edit the details** in the new file: names, date, venue, RSVP and so on. Any text can be in English, Kannada (ಕನ್ನಡ) or Hindi (हिन्दी).
   - Photo (optional): put the file in `public/photos/` and set `"photo": "photos/kavya-nikhil.jpg"`.
   - Music (optional): put the MP3 in `public/music/` and set `"music": "music/song.mp3"`. It fades in and out on its own.
   - Leave `photo`, `music` or `mapsUrl` as `""` to hide them. Set `"showWatermark": false` to remove the watermark.
3. **Render it**:
   ```bash
   npm run render -- orders/kavya-nikhil.json
   ```
   Your files are in `out/kavya-nikhil.mp4` and `out/kavya-nikhil-thumb.png`.

`npm run render:all` renders every order in `orders/`.

## Templates

| `"template"` | Look | Scenes |
|---|---|---|
| `TraditionalWedding` | Maroon and gold, glowing gold border, falling marigold petals, ornate dividers, rotating mandala | Ganesha blessing → "Together with their families" → bride & groom with parents → date & muhurtham → venue (+ map link) → reception (optional, `showReception`) → "Your presence is our blessing" |
| `ModernWedding` | Ivory and blush, Playfair Display + Allura, botanical line art that draws itself, slide and fade transitions | Save the Date → names → date → venue (+ map link) → RSVP |
| `Birthday` | Bright gradient, confetti, balloons, sparkles | You're invited → name & age → date & time → venue (+ map link) → RSVP |

To see every field a template accepts, open `src/schemas.ts`, or open the template in Studio: the right-hand
panel lets you edit every prop live. You can also paste an order's `details` object there to preview it before rendering.

## Good to know

- If an order has a mistake (missing field, wrong template name, photo file not found), the render script tells you exactly which field to fix.
- Video length adjusts itself (32–40 s), for example when the reception scene is switched off.
- Very long names shrink automatically to fit.
- Fonts come from Google Fonts through `@remotion/google-fonts`: Cinzel, Cormorant Garamond, Great Vibes, Playfair Display, Allura, Fredoka and Pacifico, with Noto Sans Kannada and Noto Sans Devanagari as fallbacks. Renders need an internet connection.
- The sample photos (`public/photos/sample-*.jpg`) are placeholder illustrations, and the sample music (`public/music/*-demo.mp3`) is a simple synthesized demo. Replace them with the customer's photo and a track you have the rights to use.
- To use a Chrome you already have installed, set `REMOTION_BROWSER=/path/to/chrome`. Otherwise Remotion downloads its own browser the first time you render.

## Project layout

```
orders/               one JSON file per customer order
public/photos/        customer photos
public/music/         background tracks
src/templates/        TraditionalWedding, ModernWedding, Birthday (+ 1080x1080 thumbnail versions)
src/components/       shared animation pieces (spring text, photo frame, petals, confetti, ...)
src/schemas.ts        zod schemas: every editable field
src/defaults.ts       default props shown in Studio
scripts/render-order.ts   npm run render
out/                  finished videos and thumbnails
```

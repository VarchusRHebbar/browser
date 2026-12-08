#!/usr/bin/env python3
"""Render the JAGATHE ZOMBiE lyric video.

usage: python3 render.py AUDIO.mp3 COVER.jpg lyrics.txt out.mp4 [--preview START DUR]
"""
import sys, subprocess, wave, math, random
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

W, H, FPS = 1920, 1080, 30
RED = (214, 31, 43)
TITLE = "JAGATHE ZOMBiE"
F_BLACK = "/usr/share/fonts/opentype/inter/InterDisplay-Black.otf"
F_MONO = "/usr/share/fonts/truetype/jetbrains-mono/JetBrainsMono-Bold.ttf"

audio, cover, lyr_path, out = sys.argv[1:5]
t0, dur_lim = 0.0, None
if "--preview" in sys.argv:
    i = sys.argv.index("--preview")
    t0, dur_lim = float(sys.argv[i + 1]), float(sys.argv[i + 2])

# ---------- lyrics ----------
lines = []
for raw in open(lyr_path, encoding="utf-8"):
    raw = raw.split("#", 1)[0].strip() if not raw.startswith("#") else ""
    if not raw:
        continue
    s, e, txt = raw.split("|", 2)
    lines.append((float(s), float(e), txt.strip()))

# ---------- audio envelope ----------
tmpwav = out + ".env.wav"
subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", audio, "-ac", "1", "-ar", "8000", tmpwav], check=True)
wf = wave.open(tmpwav)
a = np.frombuffer(wf.readframes(wf.getnframes()), dtype=np.int16).astype(np.float32) / 32768
total = len(a) / 8000
hop = 8000 // FPS
nfr = int(total * FPS)
rms = np.array([np.sqrt(np.mean(a[i * hop:(i + 1) * hop] ** 2) + 1e-9) for i in range(nfr)])
rms = rms / (np.percentile(rms, 98) + 1e-9)
env = np.clip(rms, 0, 1.2)
# transient (kick) detector
onset = np.clip(np.diff(env, prepend=env[0]) * 4, 0, 1)
kick = np.zeros_like(onset)
for i in range(nfr):
    kick[i] = max(onset[i], kick[i - 1] * 0.82 if i else 0)

# ---------- background ----------
bg = Image.open(cover).convert("L")
BW, BH = int(W * 1.22), int(H * 1.22)
s = max(BW / bg.width, BH / bg.height)
bg = bg.resize((int(bg.width * s), int(bg.height * s)), Image.LANCZOS)
bg = bg.crop(((bg.width - BW) // 2, (bg.height - BH) // 2, (bg.width - BW) // 2 + BW, (bg.height - BH) // 2 + BH))
bg = bg.filter(ImageFilter.GaussianBlur(2.2))
bgarr = np.asarray(bg).astype(np.float32) / 255.0

yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
d = np.sqrt(((xx - W / 2) / (W / 2)) ** 2 + ((yy - H / 2) / (H / 2)) ** 2)
vign = np.clip(1.15 - 0.75 * d ** 1.6, 0.05, 1.0)
lower = np.clip((yy - H * 0.45) / (H * 0.55), 0, 1)  # darken bottom for text legibility
shade = (vign * (1 - 0.55 * lower))[..., None]

rng = np.random.default_rng(7)
grain = [(rng.standard_normal((H // 2, W // 2)).astype(np.float32)) for _ in range(8)]
grain = [np.kron(g, np.ones((2, 2), np.float32))[..., None] for g in grain]

drops = [[random.uniform(0, W), random.uniform(0, H), random.uniform(18, 46), random.uniform(28, 55)] for _ in range(150)]

# ---------- text caches ----------
def font(path, size):
    return ImageFont.truetype(path, size)

def wrap(txt, f, maxw):
    words, rows, cur = txt.split(), [], ""
    for w in words:
        t = (cur + " " + w).strip()
        if f.getlength(t) <= maxw or not cur:
            cur = t
        else:
            rows.append(cur); cur = w
    rows.append(cur)
    if len(rows) == 2:  # balance two rows so no word is orphaned
        best = None
        for i in range(1, len(words)):
            a, b = " ".join(words[:i]), " ".join(words[i:])
            m = max(f.getlength(a), f.getlength(b))
            if m <= maxw and (best is None or m < best[0]):
                best = (m, [a, b])
        if best:
            rows = best[1]
    return rows

cache = {}
def line_layers(txt):
    if txt in cache:
        return cache[txt]
    size = 92
    while True:
        f = font(F_BLACK, size)
        rows = wrap(txt.upper(), f, W * 0.84)
        if len(rows) <= 2 or size <= 60:
            break
        size -= 6
    lh = int(size * 1.12)
    hgt = lh * len(rows) + 40
    white = Image.new("RGBA", (W, hgt), (0, 0, 0, 0))
    red = Image.new("RGBA", (W, hgt), (0, 0, 0, 0))
    shadow = Image.new("RGBA", (W, hgt), (0, 0, 0, 0))
    dw, dr, ds = ImageDraw.Draw(white), ImageDraw.Draw(red), ImageDraw.Draw(shadow)
    spans = []
    for r, row in enumerate(rows):
        wpx = f.getlength(row)
        x = (W - wpx) / 2
        y = 20 + r * lh
        dw.text((x, y), row, font=f, fill=(240, 240, 236, 255))
        dr.text((x, y), row, font=f, fill=RED + (255,))
        ds.text((x, y), row, font=f, fill=(0, 0, 0, 255))
        spans.append((x, wpx, y, len(row)))
    shadow = shadow.filter(ImageFilter.GaussianBlur(14))
    glow = red.filter(ImageFilter.GaussianBlur(18))
    cache[txt] = (white, red, shadow, glow, spans, hgt, lh)
    return cache[txt]

ftitle = font(F_BLACK, 180)
fsmall = font(F_MONO, 26)

def draw_title(img, alpha, glitch):
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    tw = ftitle.getlength(TITLE)
    x, y = (W - tw) / 2, H / 2 - 150
    a = int(255 * alpha)
    if glitch:
        d.text((x - 9, y), TITLE, font=ftitle, fill=(255, 0, 40, a // 2))
        d.text((x + 9, y), TITLE, font=ftitle, fill=(0, 220, 255, a // 3))
    d.text((x, y), TITLE, font=ftitle, fill=(240, 240, 236, a))
    sub = "W E   A R E   D E A D   I N S I D E"
    d.text(((W - fsmall.getlength(sub)) / 2, y + 250), sub, font=fsmall, fill=RED + (a,))
    img.alpha_composite(layer)

# ---------- motion helpers ----------
ENTER, EXIT, LYR_Y = 0.36, 0.26, H * 0.70
LEAD = 0.20   # entrance starts this long before the vocal and finishes ENTER-LEAD after it
OVERLAP = 0.06
sched = []    # per line: (enter_start, exit_start)
for j, (ls, le, lt) in enumerate(lines):
    es = ls - LEAD
    xs = le + 0.05
    if j + 1 < len(lines):
        nxt = lines[j + 1][0] - LEAD
        xs = min(xs, nxt - EXIT + OVERLAP)
    xs = max(xs, ls + 0.3)
    sched.append((es, xs))
STYLES = ["zoom_in", "slide_up", "zoom_out", "whip"]
def motion_style(i, txt):
    low = txt.lower()
    if "jagathe" in low or "wake up" in low or "run, run" in low:
        return "slam"
    return STYLES[i % len(STYLES)]
def ease_out_cubic(x): return 1 - (1 - x) ** 3
def ease_in_cubic(x): return x ** 3
def ease_out_back(x, c=1.7): return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2

# ---------- render ----------
start_f = int(t0 * FPS)
end_f = nfr if dur_lim is None else min(nfr, start_f + int(dur_lim * FPS))
cmd = ["ffmpeg", "-loglevel", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS),
       "-i", "-", "-ss", str(t0), "-i", audio, "-map", "0:v", "-map", "1:a", "-c:v", "libx264", "-preset", "medium",
       "-crf", "18", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", out]
ff = subprocess.Popen(cmd, stdin=subprocess.PIPE)

last_lyric_end = lines[-1][1]
for fi in range(start_f, end_f):
    t = fi / FPS
    e, k = env[fi], kick[fi]
    # slow drift + beat punch-in
    z = 1.0 + 0.06 * (t / total) + 0.018 * k
    cw, ch = int(W * 1.12 / z), int(H * 1.12 / z)
    cx = BW / 2 + math.sin(t * 0.13) * 60
    cy = BH / 2 + math.cos(t * 0.09) * 30
    x0, y0 = int(cx - cw / 2), int(cy - ch / 2)
    crop = Image.fromarray((bgarr[y0:y0 + ch, x0:x0 + cw] * 255).astype(np.uint8)).resize((W, H), Image.BILINEAR)
    g = np.asarray(crop).astype(np.float32)[..., None] / 255.0
    # flicker on strong hits
    flick = 1.0 - (0.35 if (k > 0.75 and random.random() < 0.25) else 0.0)
    bright = (0.55 + 0.35 * e) * flick
    rgb = np.concatenate([g * 1.0, g * 0.96, g * 0.94], axis=2) * bright * shade
    rgb[..., 0:1] += 0.10 * k * shade[..., 0:1] * (1 - lower[..., None] * 0.3)  # red pulse
    rgb += grain[fi % 8] * 0.035
    frame = Image.fromarray((np.clip(rgb, 0, 1) * 255).astype(np.uint8)).convert("RGBA")

    # rain
    rd = ImageDraw.Draw(frame)
    for dp in drops:
        dp[1] = (dp[1] + dp[3]) % (H + 60)
        dp[0] = (dp[0] - dp[3] * 0.18) % W
        rd.line([(dp[0], dp[1]), (dp[0] + dp[2] * 0.18, dp[1] - dp[2])], fill=(200, 205, 210, 38), width=2)

    # title card: intro and outro
    if t < 1.45:
        draw_title(frame, min(1, t / 0.4) * min(1, (1.45 - t) / 0.25), random.random() < 0.3)
    elif t > last_lyric_end + 0.6:
        tt = t - last_lyric_end - 0.6
        fade_out = min(1, max(0, (total - t) / 2.0))
        draw_title(frame, min(1, tt / 0.8) * fade_out, random.random() < 0.12 + 0.3 * k)

    # lyrics (with motion)
    active = [(i, ls, le, lt) for i, (ls, le, lt) in enumerate(lines) if sched[i][0] <= t <= sched[i][1] + EXIT]
    for (i, s, en, txt) in active:
        white, red, shadow, glow, spans, hgt, lh = line_layers(txt)
        prog = np.clip((t - s) / max(0.3, (en - s) * 0.92), 0, 1)
        nchar = sum(sp[3] for sp in spans)
        filled = prog * nchar
        mask = Image.new("L", (W, hgt), 0)
        md = ImageDraw.Draw(mask)
        acc = 0
        for (x, wpx, y, n) in spans:
            frac = np.clip((filled - acc) / n, 0, 1)
            if frac > 0:
                md.rectangle([0, y - 20, x + wpx * frac, y + lh + 10], fill=255)
            acc += n
        layer = Image.new("RGBA", (W, hgt), (0, 0, 0, 0))
        layer.alpha_composite(shadow)
        gl = glow.copy(); gl.putalpha(Image.eval(gl.getchannel("A"), lambda v: int(v * (0.55 + 0.45 * k))))
        layer.alpha_composite(Image.composite(gl, Image.new("RGBA", gl.size), mask))
        layer.alpha_composite(white)
        layer.alpha_composite(Image.composite(red, Image.new("RGBA", red.size), mask))
        bbox = layer.getbbox()
        if not bbox:
            continue
        layer = layer.crop(bbox)
        # local centre of the cropped text relative to the line centre
        ox = (bbox[0] + bbox[2]) / 2 - W / 2
        oy = (bbox[1] + bbox[3]) / 2 - hgt / 2

        # ---- motion ----
        style = motion_style(i, txt)
        ein = np.clip((t - sched[i][0]) / ENTER, 0, 1)      # 0 -> 1 entering
        eout = np.clip((t - sched[i][1]) / EXIT, 0, 1)                # 0 -> 1 leaving
        hold = np.clip((t - s) / max(0.5, en - s), 0, 1)
        sc, dx, dy, alpha, blur = 1.0, 0.0, 0.0, 1.0, 0.0
        ein, eout, hold = float(ein), float(eout), float(hold)
        if style == "slam":
            e = ease_out_back(ein, 2.2); sc = 2.4 - 1.4 * e; alpha = min(1, ein * 2.5); blur = (1 - ein) * 10
        elif style == "zoom_in":
            e = ease_out_cubic(ein); sc = 1.7 - 0.7 * e; alpha = ein; blur = (1 - ein) * 7
        elif style == "zoom_out":
            e = ease_out_back(ein, 1.6); sc = 0.45 + 0.55 * e; alpha = min(1, ein * 1.6)
        elif style == "slide_up":
            e = ease_out_cubic(ein); dy = (1 - e) * 140; alpha = ein; blur = (1 - ein) * 4
        elif style == "whip":
            e = ease_out_cubic(ein); side = -1 if i % 2 else 1
            dx = side * (1 - e) * 420; alpha = min(1, ein * 1.8); blur = (1 - ein) * 9
        # slow push-in while held + beat pulse
        sc *= 1.0 + 0.07 * hold + 0.035 * k
        # exits
        if eout > 0:
            x_ = ease_in_cubic(eout)
            ex = i % 3
            if ex == 0:   # fly past camera
                sc *= 1 + 0.9 * x_; blur = max(blur, x_ * 8)
            elif ex == 1: # shrink away
                sc *= 1 - 0.45 * x_
            else:         # drift up
                dy -= 120 * x_; blur = max(blur, x_ * 4)
            alpha *= 1 - eout
        if alpha <= 0.01:
            continue
        if abs(sc - 1) > 0.004:
            layer = layer.resize((max(1, int(layer.width * sc)), max(1, int(layer.height * sc))), Image.BILINEAR)
        if blur > 0.6:
            layer = layer.filter(ImageFilter.GaussianBlur(float(blur)))
        if alpha < 1:
            layer.putalpha(Image.eval(layer.getchannel("A"), lambda v: int(v * alpha)))
        cx = W / 2 + ox * sc + dx
        cy = LYR_Y + oy * sc + dy
        px, py = int(cx - layer.width / 2), int(cy - layer.height / 2)
        # glitch: RGB split on entry and on hard hits
        if (0 <= t - s < 0.14) or (eout == 0 and k > 0.85 and random.random() < 0.3):
            off = random.randint(6, 16)
            ghost = layer.copy(); ghost.putalpha(Image.eval(ghost.getchannel("A"), lambda v: v // 3))
            frame.alpha_composite(ghost, (px + off, py))
            frame.alpha_composite(ghost, (px - off, py))
        frame.alpha_composite(layer, (px, py))
        # next line preview (only for the line currently being sung)
        if s <= t <= sched[i][1] and i + 1 < len(lines) and lines[i + 1][0] - en < 2.5:
            nt = lines[i + 1][2].upper()
            ImageDraw.Draw(frame).text(((W - fsmall.getlength(nt)) / 2, LYR_Y + hgt / 2 + 30), nt, font=fsmall,
                                       fill=(170, 170, 170, int(130 * min(1, ein))))

    # corner tag
    cd = ImageDraw.Draw(frame)
    if 1.45 <= t <= last_lyric_end + 0.6:
        cd.text((60, 52), TITLE, font=fsmall, fill=(235, 235, 235, 170))
        cd.rectangle([60, 92, 60 + 54, 96], fill=RED + (220,))
    tc = f"{int(t // 60):02d}:{int(t % 60):02d}"
    cd.text((W - 60 - fsmall.getlength(tc), 52), tc, font=fsmall, fill=(200, 200, 200, 120))

    ff.stdin.write(frame.convert("RGB").tobytes())
    if fi % 300 == 0:
        print(f"frame {fi}/{end_f}", flush=True)

ff.stdin.close()
ff.wait()
import os; os.remove(tmpwav)
print("done", out)

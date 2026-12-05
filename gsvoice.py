# GS Voice v2 - live voice typing in Roman Urdu anywhere + clipboard notebook (Windows 10/11)
import os, sys, json, time, wave, io, threading, queue, uuid, ctypes, audioop, webbrowser, math
from ctypes import wintypes as W
import urllib.request, urllib.error
import tkinter as tk
from tkinter import ttk

APP = "GS Voice"
DIR = os.path.join(os.environ.get("APPDATA", os.path.expanduser("~")), "GSVoice")
os.makedirs(DIR, exist_ok=True)
CFG_F, CLIP_F, LOG_F = (os.path.join(DIR, n) for n in ("config.json", "clipboard.json", "log.txt"))
RATE, BLOCK, FMS = 16000, 480, 30          # 30 ms frames
GREEN, RED, DARK = "#1F6B41", "#E5484D", "#0E1310"
KEEP_CLIPS = 5000

WIN = os.name == "nt"
if WIN:
    u32, gdi, k32 = ctypes.windll.user32, ctypes.windll.gdi32, ctypes.windll.kernel32
    H = ctypes.c_void_p
    for f, r, a in [("GetDC", H, [H]), ("ReleaseDC", ctypes.c_int, [H, H]), ("GetParent", H, [H]),
                    ("GetForegroundWindow", H, []), ("SetForegroundWindow", W.BOOL, [H]),
                    ("GetWindowLongW", ctypes.c_long, [H, ctypes.c_int]), ("SetWindowLongW", ctypes.c_long, [H, ctypes.c_int, ctypes.c_long]),
                    ("GetWindowThreadProcessId", W.DWORD, [H, ctypes.POINTER(W.DWORD)]),
                    ("UpdateLayeredWindow", W.BOOL, [H, H, ctypes.c_void_p, ctypes.c_void_p, H, ctypes.c_void_p, W.DWORD, ctypes.c_void_p, W.DWORD]),
                    ("GetClipboardSequenceNumber", W.DWORD, [])]:
        fn = getattr(u32, f); fn.restype = r; fn.argtypes = a
    for f, r, a in [("CreateCompatibleDC", H, [H]), ("DeleteDC", W.BOOL, [H]), ("SelectObject", H, [H, H]),
                    ("DeleteObject", W.BOOL, [H]),
                    ("CreateDIBSection", H, [H, ctypes.c_void_p, ctypes.c_uint, ctypes.POINTER(ctypes.c_void_p), H, W.DWORD])]:
        fn = getattr(gdi, f); fn.restype = r; fn.argtypes = a

def log(*a):
    try:
        with open(LOG_F, "a", encoding="utf-8") as h: h.write(time.strftime("%m-%d %H:%M:%S ") + " ".join(map(str, a)) + "\n")
    except Exception: pass

def jload(f, d):
    try:
        with open(f, encoding="utf-8") as h: return json.load(h)
    except Exception: return d

def jsave(f, d):
    tmp = f + ".tmp"
    with open(tmp, "w", encoding="utf-8") as h: json.dump(d, h, ensure_ascii=False)
    os.replace(tmp, f)

CFG = {"groq_key": "", "x": None, "y": None, "mic_hotkey": "<ctrl>+<alt>+m", "clip_hotkey": "<ctrl>+<alt>+v",
       "words": "Noon, Amazon, Alibaba, sourcing, product, order, WhatsApp", "auto_live": False, "auto_set": False}
CFG.update(jload(CFG_F, {}))

SYSTEM = """You are a dictation cleanup + transliteration engine, not a chatbot. Input = a speech-to-text piece (often Urdu script, sometimes Hindi or English). Output = exactly what the speaker said, typed in Roman Urdu the way Pakistanis type on WhatsApp.
RULES
1. Word for word. Never add, remove, reorder, summarise, translate or answer. Same meaning, same order.
2. Urdu/Hindi words -> simple Roman Urdu: mein, hai, hain, kya, nahi, acha, theek, kar, raha, wala, bhai, yaar, kyun, abhi, chahiye, karna, hoga.
3. Words spoken in English -> correct English spelling (website, order, product, price, please, ok, delivery, sample). Never spell English phonetically.
4. NUMBERS ARE ALWAYS DIGITS, in Urdu or English: ek/aik=1, do=2, teen=3, char=4, paanch=5, chhe=6, saat=7, aath=8, nau=9, das=10, bees=20, pachas=50, sau=100, hazaar=1000, lakh=100000, dairh=1.5, dhai=2.5, sawa/sarhe as numbers. Join compound numbers: paanch sau -> 500, dairh hazaar -> 1500, do lakh -> 200000, two hundred -> 200, zero three seven one -> 0371. Counting "ek do teen" -> 1 2 3. Ordinals: pehla/pehli stay words.
   Only when "do" means GIVE (imperative: mujhe do, de do, karne do) keep the word "do".
5. Fix an obviously misheard word ONLY when the context makes the intended word certain (homophones, broken English words, the user's own words list). If unsure, keep what was heard.
6. Spoken commands: "full stop" -> ".", "comma" -> ",", "question mark"/"sawal" at the end -> "?", "new line"/"nayi line"/"agli line" -> line break.
7. Light natural punctuation. No quotes, notes, labels or greetings you did not hear.
8. The piece is part of a longer live dictation and may start or end mid-sentence: keep it so, do not repeat the PREVIOUS TEXT.
9. If the input is only noise, filler (umm, hmm) or a subtitle credit, output nothing.
EXAMPLES
مجھے دو کلو چاول چاہیے -> mujhe 2 kilo chawal chahiye
ایک دو تین چار -> 1 2 3 4
یہ فائل مجھے دو -> ye file mujhe do
اس کی قیمت پانچ سو روپے ہے -> is ki qeemat 500 rupay hai
ڈیڑھ ہزار پیس کا آرڈر -> 1500 piece ka order
میرا نمبر زیرو تین سات ایک ہے -> mera number 0371 hai
آپ کی ویب سائٹ بہت اچھی ہے کوئسچن مارک -> aap ki website bohat achi hai?"""

# ---------------- Groq ----------------
def _post(url, body, ctype, timeout=40):
    req = urllib.request.Request(url, data=body, method="POST",
        headers={"Authorization": "Bearer " + CFG["groq_key"].strip(), "Content-Type": ctype, "User-Agent": "GSVoice/2.0"})
    with urllib.request.urlopen(req, timeout=timeout) as r: return json.loads(r.read().decode("utf-8"))

def transcribe(wav, prompt):
    b = "----gs" + uuid.uuid4().hex
    parts = []
    def field(n, v): parts.append(f'--{b}\r\nContent-Disposition: form-data; name="{n}"\r\n\r\n{v}\r\n'.encode())
    field("model", "whisper-large-v3"); field("language", "ur"); field("temperature", "0"); field("response_format", "json")
    p = ((CFG.get("words") or "")[:120] + ". " + (prompt or "")[-150:]).strip(". ")
    if p: field("prompt", p)
    parts.append(f'--{b}\r\nContent-Disposition: form-data; name="file"; filename="a.wav"\r\nContent-Type: audio/wav\r\n\r\n'.encode() + wav + b"\r\n")
    parts.append(f"--{b}--\r\n".encode())
    return _post("https://api.groq.com/openai/v1/audio/transcriptions", b"".join(parts), "multipart/form-data; boundary=" + b).get("text", "").strip()

MODELS = ["openai/gpt-oss-120b", "openai/gpt-oss-20b", "qwen/qwen3.8-27b", "llama-3.3-70b-versatile"]
_mi = [0]

def roman(text, context):
    msg = [{"role": "system", "content": SYSTEM}]
    if CFG.get("words"): msg.append({"role": "user", "content": "USER'S OWN WORDS (spell exactly like this): " + CFG["words"][:400]})
    if context: msg.append({"role": "user", "content": "PREVIOUS TEXT (context only, never repeat it): " + context[-240:]})
    msg.append({"role": "user", "content": "CONVERT: " + text})
    last = None
    while _mi[0] < len(MODELS):
        m = MODELS[_mi[0]]
        body = {"model": m, "temperature": 0, "max_completion_tokens": 1500, "messages": msg}
        if "gpt-oss" in m: body["reasoning_effort"] = "low"
        try:
            r = _post("https://api.groq.com/openai/v1/chat/completions", json.dumps(body).encode(), "application/json")
            out = (r["choices"][0]["message"].get("content") or "").strip().strip('"')
            return out[8:].strip() if out.upper().startswith("CONVERT:") else out
        except urllib.error.HTTPError as ex:
            last = ex
            if ex.code in (400, 403, 404): log("model", m, ex.code); _mi[0] += 1; continue
            raise
    _mi[0] = 0
    raise last

import re
def clean(out, ctx):
    out = re.sub(r"[ \t]+", " ", out.replace("\r", "")).strip()
    out = re.sub(r"\s+([,.?!])", r"\1", out)
    # drop words repeated from the end of the previous piece (chunk boundary)
    a, b = ctx.lower().split(), out.split()
    for n in range(min(6, len(a), len(b)), 0, -1):
        if n >= 2 and [w.strip(",.?!").lower() for w in b[:n]] == [w.strip(",.?!") for w in a[-n:]]:
            b = b[n:]; break
    out = " ".join(b) if "\n" not in out else out
    return out

HALLU = ("thank you", "thanks for watching", "subscribe", "شکریہ", "سبسکرائب", "like and", "please like", "amara.org", "ترجمہ")

# ---------------- typing ----------------
from pynput.keyboard import Controller, Key, GlobalHotKeys
KB = Controller()

def type_text(t):
    lines = t.split("\n")
    for i, ln in enumerate(lines):
        if ln: KB.type(ln)
        if i < len(lines) - 1:
            with KB.pressed(Key.shift): KB.press(Key.enter); KB.release(Key.enter)

def paste():
    with KB.pressed(Key.ctrl): KB.press("v"); KB.release("v")

# ---------------- recorder: continuous live chunks ----------------
class Recorder:
    MIN, MAX, PAUSE, END = 100, 200, 10, 22     # frames: 3 s min, 6 s max, 300 ms pause, 660 ms end-of-speech
    def __init__(self, out):
        self.out, self.on, self.gen = out, False, 0
        self.level, self.hist = 0.0, [0.0] * 9
    def start(self):
        if self.on: return
        self.gen += 1; self.on = True; threading.Thread(target=self.run, args=(self.gen,), daemon=True).start()
    def stop(self): self.on = False
    def alive(self, g): return self.on and self.gen == g
    def run(self, g):
        import sounddevice as sd
        for attempt in range(4):
            if not self.alive(g): break
            try:
                self.run1(sd, g); break
            except Exception as ex:
                log("mic", attempt, ex)
                if attempt == 3 and self.alive(g): self.on = False; self.out.put(("error", "Mic nahi khul raha: " + str(ex)[:60])); self.out.put(("dead", 1))
                else:
                    try: sd._terminate(); sd._initialize()
                    except Exception: pass
                    time.sleep(1.2)
        self.level = 0; self.hist = [0.0] * 9
    def run1(self, sd, g):
        fr, en, noise, cal, sil, voiced = [], [], None, [], 0, 0
        if True:
            with sd.RawInputStream(samplerate=RATE, channels=1, dtype="int16", blocksize=BLOCK) as st:
                while self.alive(g):
                    d, _ = st.read(BLOCK); d = bytes(d); e = audioop.rms(d, 2)
                    self.level = min(1.0, e / 2500); self.hist = self.hist[1:] + [self.level]
                    if noise is None:
                        cal.append(e)
                        if len(cal) >= 10: noise = max(70, sorted(cal)[5])
                        continue
                    thr = max(noise * 2.5, 230)
                    sp = e > thr
                    if not sp and not voiced: noise = noise * 0.98 + e * 0.02
                    fr.append(d); en.append(e)
                    if sp: voiced += 1; sil = 0
                    else: sil += 1
                    if not voiced:
                        fr, en = fr[-8:], en[-8:]; continue          # keep 240 ms pre-roll only
                    n = len(fr)
                    if sil >= self.END:                               # speaker stopped
                        self.emit(fr, voiced); fr, en, voiced, sil = [], [], 0, 0
                    elif n >= self.MIN and sil >= self.PAUSE:         # natural tiny pause
                        self.emit(fr, voiced); fr, en, voiced, sil = [], [], 0, 0
                    elif n >= self.MAX:                               # non-stop talking: cut at quietest point
                        best, bi = 1e9, n - 1
                        for i in range(self.MIN - 20, n - 2):
                            s = en[i - 1] + en[i] + en[i + 1]
                            if s < best: best, bi = s, i
                        self.emit(fr[:bi + 1], voiced); fr, en = fr[bi + 1:], en[bi + 1:]
                        voiced = sum(1 for x in en if x > thr); sil = 0
                if voiced and fr: self.emit(fr, voiced)
    def emit(self, frames, voiced):
        if voiced < 6: return                                   # < 180 ms of voice = noise
        self.out.put(("pcm", b"".join(frames)))

def wav_bytes(pcm):
    buf = io.BytesIO()
    with wave.open(buf, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(RATE); w.writeframes(pcm)
    return buf.getvalue()

# ---------------- floating widget (per-pixel alpha) ----------------
from PIL import Image, ImageDraw, ImageFilter, ImageFont

import functools
@functools.lru_cache(maxsize=16)
def font(sz, bold=True):
    for n in (("seguisb.ttf", "segoeuib.ttf") if bold else ("segoeui.ttf",)):
        try: return ImageFont.truetype(n, sz)
        except Exception: pass
    return ImageFont.load_default()

class BMI(ctypes.Structure):
    _fields_ = [("biSize", W.DWORD), ("biWidth", W.LONG), ("biHeight", W.LONG), ("biPlanes", W.WORD), ("biBitCount", W.WORD),
                ("biCompression", W.DWORD), ("biSizeImage", W.DWORD), ("biXPelsPerMeter", W.LONG), ("biYPelsPerMeter", W.LONG),
                ("biClrUsed", W.DWORD), ("biClrImportant", W.DWORD)]

def ulw(hwnd, img, x, y):
    w, h = img.size
    r, g, b, a = img.convert("RGBa").split()
    data = Image.merge("RGBA", (b, g, r, a)).tobytes()
    sdc = u32.GetDC(None); mdc = gdi.CreateCompatibleDC(sdc)
    bi = BMI(ctypes.sizeof(BMI), w, -h, 1, 32, 0, 0, 0, 0, 0, 0)
    bits = ctypes.c_void_p()
    hbm = gdi.CreateDIBSection(mdc, ctypes.byref(bi), 0, ctypes.byref(bits), None, 0)
    ctypes.memmove(bits, data, len(data)); old = gdi.SelectObject(mdc, hbm)
    pt, sz, src = W.POINT(x, y), W.SIZE(w, h), W.POINT(0, 0)
    blend = (ctypes.c_ubyte * 4)(0, 0, 255, 1)
    ok = u32.UpdateLayeredWindow(hwnd, sdc, ctypes.byref(pt), ctypes.byref(sz), mdc, ctypes.byref(src), 0, blend, 2)
    gdi.SelectObject(mdc, old); gdi.DeleteObject(hbm); gdi.DeleteDC(mdc); u32.ReleaseDC(None, sdc)
    return ok

class Widget:
    LW, LH = 250, 110                    # logical size
    def __init__(self, app):
        self.app = app
        try: dpi = u32.GetDpiForSystem()
        except Exception: dpi = 96
        self.k = max(1.0, dpi / 96)
        self.W, self.H = int(self.LW * self.k), int(self.LH * self.k)
        self.cx, self.cy = self.LW - 55, 55          # mic centre (logical)
        self.nx, self.ny = self.cx - 30, self.cy - 30  # notebook corner button
        t = self.t = tk.Toplevel(app.root); t.overrideredirect(True); t.attributes("-topmost", True)
        sw, sh = t.winfo_screenwidth(), t.winfo_screenheight()
        self.x = CFG["x"] if CFG["x"] is not None else sw - self.W - 20
        self.y = CFG["y"] if CFG["y"] is not None else sh // 2 - self.H // 2
        self.x = min(max(0, self.x), sw - self.W); self.y = min(max(0, self.y), sh - self.H)
        t.geometry(f"{self.W}x{self.H}+{self.x}+{self.y}")
        self.f = tk.Frame(t, width=self.W, height=self.H, bg="black"); self.f.pack()
        t.update_idletasks()
        self.hwnd = u32.GetParent(t.winfo_id())
        st = u32.GetWindowLongW(self.hwnd, -20)
        u32.SetWindowLongW(self.hwnd, -20, st | 0x00080000 | 0x08000000 | 0x00000080 | 0x00000008)
        # bind ONLY on the toplevel: child frame events reach it via bindtags (binding both fired every click twice)
        t.bind("<ButtonPress-1>", self.down); t.bind("<B1-Motion>", self.drag); t.bind("<ButtonRelease-1>", self.up)
        t.bind("<Button-3>", app.menu); t.bind("<Motion>", self.hover); t.bind("<Leave>", lambda e: self.sethov(None))
        self.last_up = 0
        self.hov, self.shadow_cache, self.last_key = None, {}, None
        self.tick()

    def L(self, e):  # event -> logical coords
        return (e.x_root - self.x) / self.k, (e.y_root - self.y) / self.k
    def which(self, e):
        x, y = self.L(e)
        if math.hypot(x - self.nx, y - self.ny) <= 15: return "note"
        if math.hypot(x - self.cx, y - self.cy) <= 32: return "mic"
        return "pill"
    def hover(self, e): self.sethov(self.which(e))
    def sethov(self, h):
        if h != self.hov: self.hov = h; self.draw(True)
    def down(self, e): self.dx, self.dy, self.ox, self.oy, self.moved = e.x_root, e.y_root, self.x, self.y, False
    def drag(self, e):
        if abs(e.x_root - self.dx) + abs(e.y_root - self.dy) > 4: self.moved = True
        if self.moved:
            self.x, self.y = self.ox + e.x_root - self.dx, self.oy + e.y_root - self.dy
            self.t.geometry(f"+{self.x}+{self.y}"); self.draw(True)
    def up(self, e):
        if self.moved: CFG["x"], CFG["y"] = self.x, self.y; jsave(CFG_F, CFG); return
        if time.time() - self.last_up < 0.35: return
        self.last_up = time.time()
        w = self.which(e)
        if w == "note": self.app.show_clips()
        elif w in ("mic", "pill"): self.app.toggle()

    def tick(self):
        self.draw(False)
        self.t.after(50 if self.app.live or self.app.busy else 250, self.tick)

    def shadow(self, live, S):
        key = (live, S)
        if key not in self.shadow_cache:
            im = Image.new("RGBA", (self.LW * S, self.LH * S), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
            cx, cy = self.cx * S, (self.cy + 5) * S
            if live: d.rounded_rectangle((cx - 178 * S, cy - 23 * S, cx, cy + 23 * S), radius=23 * S, fill=(0, 0, 0, 95))
            d.ellipse((cx - 31 * S, cy - 31 * S, cx + 31 * S, cy + 31 * S), fill=(0, 0, 0, 120))
            self.shadow_cache[key] = im.filter(ImageFilter.GaussianBlur(9 * S))
        return self.shadow_cache[key]

    def draw(self, force):
        a = self.app; live = a.live; now = time.time()
        key = (live, self.hov, a.busy > 0, a.clipopen, self.x, self.y)
        if not force and not live and not a.busy and key == self.last_key: return
        self.last_key = key
        Si = max(2, int(round(2 * self.k)))
        R = lambda v: int(round(v * Si))
        size = (self.LW * Si, self.LH * Si)
        im = self.shadow(live, Si).copy()
        def comp():
            L = Image.new("RGBA", size, (0, 0, 0, 0)); return L, ImageDraw.Draw(L)
        mix = lambda c1, c2, t: tuple(int(c1[j] + (c2[j] - c1[j]) * t) for j in range(3)) + (255,)
        cx, cy = self.cx * Si, self.cy * Si
        PILL = (13, 18, 15)
        if live:
            L, d = comp()
            p = 0.5 + 0.5 * math.sin(now * 3.2); rr = R(31 + 4 + 4 * p + 6 * a.rec.level)
            d.ellipse((cx - rr, cy - rr, cx + rr, cy + rr), outline=(229, 72, 77, int(60 + 70 * (1 - p))), width=R(2))
            im.alpha_composite(L)
            L, d = comp()
            d.rounded_rectangle((cx - R(176), cy - R(22), cx, cy + R(22)), radius=R(22), fill=PILL + (242,), outline=(60, 68, 64, 255), width=R(1))
            blink = 0.5 + 0.5 * math.sin(now * 5); dx = cx - R(160)
            d.ellipse((dx, cy - R(4), dx + R(8), cy + R(4)), fill=mix(PILL, (229, 72, 77), 0.35 + 0.65 * blink))
            el = int(now - a.t_on)
            d.text((dx + R(14), cy), f"LIVE  {el // 60:02d}:{el % 60:02d}", font=font(R(11)), fill=(255, 255, 255, 240), anchor="lm")
            bx = cx - R(78)
            for i, v in enumerate(a.rec.hist):
                hgt = R(3) + v * R(26) * (0.75 + 0.25 * math.sin(now * 9 + i))
                x0 = bx + i * R(6)
                d.rounded_rectangle((x0, cy - hgt / 2, x0 + R(3), cy + hgt / 2), radius=R(1.5), fill=(255, 138, 141, 255))
            if a.busy:
                for i in range(3):
                    t = 0.5 + 0.5 * math.sin(now * 6 - i)
                    d.ellipse((cx - R(46) + i * R(6), cy + R(11), cx - R(43) + i * R(6), cy + R(14)), fill=mix(PILL, (245, 165, 36), 0.3 + 0.7 * t))
            im.alpha_composite(L)
        # mic button
        L, d = comp()
        r0 = R(30 + (1.5 if self.hov == "mic" else 0))
        top, bot = ((246, 96, 100), (170, 28, 36)) if live else ((40, 58, 49), (11, 16, 13))
        step = max(1, Si)
        for i in range(r0, 0, -step):
            t = i / r0
            d.ellipse((cx - i, cy - i, cx + i, cy + i), fill=mix(top, bot, t))
        d.ellipse((cx - r0, cy - r0, cx + r0, cy + r0), outline=mix(bot, (255, 255, 255), 0.25), width=R(1))
        ic = (255, 255, 255, 255) if live else (74, 222, 128, 255)
        d.rounded_rectangle((cx - R(6), cy - R(14), cx + R(6), cy + R(4)), radius=R(6), fill=ic)
        d.arc((cx - R(11), cy - R(7), cx + R(11), cy + R(11)), 0, 180, fill=ic, width=R(2))
        d.line((cx, cy + R(11), cx, cy + R(16)), fill=ic, width=R(2)); d.line((cx - R(5), cy + R(16), cx + R(5), cy + R(16)), fill=ic, width=R(2))
        sc = (229, 72, 77, 255) if live else (128, 138, 133, 255)
        d.ellipse((cx + R(16), cy + R(16), cx + R(27), cy + R(27)), fill=sc, outline=(13, 18, 15, 255), width=R(2))
        im.alpha_composite(L)
        # notebook corner button
        L, d = comp()
        nx, ny, nr = self.nx * Si, self.ny * Si, R(13 + (1.5 if self.hov == "note" else 0))
        d.ellipse((nx - nr - R(2), ny - nr - R(1), nx + nr + R(2), ny + nr + R(3)), fill=(0, 0, 0, 55))
        im.alpha_composite(L.filter(ImageFilter.GaussianBlur(R(2))))
        L, d = comp()
        d.ellipse((nx - nr, ny - nr, nx + nr, ny + nr), fill=(205, 232, 214, 255) if a.clipopen else (246, 248, 247, 255), outline=(210, 216, 213, 255), width=R(1))
        nc = (31, 107, 65, 255)
        d.rounded_rectangle((nx - R(5), ny - R(7), nx + R(6), ny + R(7)), radius=R(2), outline=nc, width=R(1.5))
        for i in range(3): d.line((nx - R(2), ny - R(3) + i * R(3), nx + R(3), ny - R(3) + i * R(3)), fill=nc, width=R(1))
        for i in range(3): d.ellipse((nx - R(7), ny - R(5) + i * R(4), nx - R(4), ny - R(2) + i * R(4)), fill=nc)
        im.alpha_composite(L)
        img = im.resize((self.W, self.H), Image.LANCZOS)
        if not ulw(self.hwnd, img, self.x, self.y): log("ulw failed")

# ---------------- app ----------------
class App:
    def __init__(self):
        self.root = tk.Tk(); self.root.withdraw()
        self.q, self.ui = queue.Queue(), queue.Queue()
        self.rec = Recorder(self.q)
        self.live, self.busy, self.t_on, self.ctx, self.raw_ctx = False, 0, 0, "", ""
        self.clips = jload(CLIP_F, [])
        self.seq, self.last_ext, self.tip, self.clipwin, self.clipopen = 0, None, None, None, False
        self.m = tk.Menu(self.root, tearoff=0)
        self.m.add_command(label="Mic on / off      Ctrl+Alt+M", command=self.toggle)
        self.m.add_command(label="Clipboard notebook   Ctrl+Alt+V", command=self.show_clips)
        self.m.add_separator(); self.m.add_command(label="Settings", command=self.settings); self.m.add_command(label="Quit", command=self.quit)
        self.w = Widget(self)
        threading.Thread(target=self.worker, daemon=True).start()
        self.hotkeys()
        self.root.after(60, self.pump); self.root.after(700, self.watch_clip); self.root.after(300, self.track_fg)
        if not CFG.get("auto_set"):
            self.autostart_set(True); CFG["auto_set"] = True; jsave(CFG_F, CFG)
        elif self.autostart_get(): self.autostart_set(True)        # keep path of this exe fresh
        if not CFG["groq_key"]: self.root.after(400, self.settings)
        elif CFG.get("auto_live"): self.root.after(2500, lambda: (not self.live) and self.toggle())

    def menu(self, e): self.m.tk_popup(e.x_root, e.y_root)

    def toast(self, text, ms=2400):
        if self.tip: self.tip.destroy()
        t = self.tip = tk.Toplevel(self.root); t.overrideredirect(True); t.attributes("-topmost", True); t.attributes("-alpha", 0.95)
        tk.Label(t, text=text, bg=DARK, fg="white", font=("Segoe UI", 9), padx=12, pady=7, wraplength=280, justify="left").pack()
        t.update_idletasks()
        x = max(0, self.w.x + int((self.w.cx - 180) * self.w.k) - t.winfo_width()); y = self.w.y + int((self.w.cy + 30) * self.w.k)
        t.geometry(f"+{max(0, self.w.x - t.winfo_width() + int(60 * self.w.k))}+{y}")
        h = u32.GetParent(t.winfo_id()); u32.SetWindowLongW(h, -20, u32.GetWindowLongW(h, -20) | 0x08000000 | 0x00000080)
        t.after(ms, lambda: (t.destroy(), setattr(self, "tip", None)) if self.tip is t else None)

    def toggle(self):
        if not CFG["groq_key"]: self.settings(); return
        if self.live:
            self.live = False; self.rec.stop()
        else:
            self.live, self.t_on, self.ctx, self.raw_ctx = True, time.time(), "", ""; self.rec.start()
        self.w.draw(True)

    # --- speech worker: strictly in order, merges backlog so nothing is lost ---
    def worker(self):
        while True:
            kind, data = self.q.get()
            if kind == "error": self.ui.put(("toast", data)); continue
            if kind == "dead": self.ui.put(("dead", 1)); continue
            pcm = [data]
            while True:
                try:
                    k2, d2 = self.q.get_nowait()
                    if k2 == "pcm": pcm.append(d2)
                except queue.Empty: break
            audio = b"".join(pcm)
            self.busy += 1
            try:
                for attempt in range(6):
                    try:
                        raw = transcribe(wav_bytes(audio), self.raw_ctx); break
                    except urllib.error.HTTPError as ex:
                        if ex.code == 429 and attempt < 5:
                            wait = float(ex.headers.get("retry-after") or 3); time.sleep(min(20, wait))
                            while True:   # grab what arrived meanwhile
                                try:
                                    k2, d2 = self.q.get_nowait()
                                    if k2 == "pcm": audio += d2
                                except queue.Empty: break
                            continue
                        raise
                low = raw.lower().strip(" .!،۔")
                if len(low) < 2 or any(h in low for h in HALLU) and len(low) < 40: continue
                self.raw_ctx = (self.raw_ctx + " " + raw)[-300:]
                out = None
                for attempt in range(4):
                    try: out = roman(raw, self.ctx); break
                    except urllib.error.HTTPError as ex:
                        if ex.code == 429 and attempt < 3: time.sleep(min(15, float(ex.headers.get("retry-after") or 2))); continue
                        raise
                out = clean(out, self.ctx)
                if out:
                    self.ctx = (self.ctx + " " + out)[-400:]
                    self.ui.put(("type", out))
            except urllib.error.HTTPError as ex:
                try: det = json.loads(ex.read().decode()).get("error", {}).get("message", "")[:90]
                except Exception: det = ""
                log("http", ex.code, det)
                self.ui.put(("toast", "API key galat hai, Settings mein theek karein" if ex.code == 401 else
                             ("Groq ki free limit poori ho gayi, thori der baad" if ex.code == 429 else f"Error {ex.code}: {det}")))
            except Exception as ex:
                log("err", ex); self.ui.put(("toast", "Internet masla: " + str(ex)[:70]))
            finally:
                self.busy -= 1

    def pump(self):
        try:
            while True:
                k, v = self.ui.get_nowait()
                if k == "toast": self.toast(v, 3800)
                elif k == "type": self.back(); type_text(v + " ")
                elif k == "toggle": self.toggle()
                elif k == "dead": self.live = False; self.w.draw(True)
                elif k == "clips": self.show_clips()
        except queue.Empty: pass
        self.root.after(40, self.pump)

    def mine(self, h):
        if not h: return True
        pid = W.DWORD(); u32.GetWindowThreadProcessId(h, ctypes.byref(pid))
        return pid.value == os.getpid()
    def track_fg(self):
        h = u32.GetForegroundWindow()
        if h and not self.mine(h): self.last_ext = h
        self.root.after(250, self.track_fg)
    def back(self):
        if self.mine(u32.GetForegroundWindow()) and self.last_ext:
            u32.SetForegroundWindow(self.last_ext); time.sleep(0.06)

    def hotkeys(self):
        try:
            self.hk = GlobalHotKeys({CFG["mic_hotkey"]: lambda: self.ui.put(("toggle", 1)),
                                     CFG["clip_hotkey"]: lambda: self.ui.put(("clips", 1))})
            self.hk.daemon = True; self.hk.start()
        except Exception as ex: log("hotkey", ex)

    # ---------- clipboard notebook ----------
    def watch_clip(self):
        try:
            s = u32.GetClipboardSequenceNumber()
            if s != self.seq:
                self.seq = s
                t = self.root.clipboard_get()
                if t and t.strip(): self.add_clip(t)
        except Exception: pass
        self.root.after(500, self.watch_clip)

    def add_clip(self, t):
        for c in self.clips:
            if c["text"] == t: self.clips.remove(c); c["t"] = time.time(); self.clips.insert(0, c); break
        else: self.clips.insert(0, {"text": t, "t": time.time(), "pin": False, "fav": False})
        keep, n = [], 0
        for c in self.clips:
            if c["pin"] or c["fav"]: keep.append(c)
            elif n < KEEP_CLIPS: keep.append(c); n += 1
        self.clips = keep; jsave(CLIP_F, self.clips)
        if self.clipwin and self.clipopen: self.fill()

    @staticmethod
    def ago(t):
        s = time.time() - t
        if s < 60: return "abhi"
        if s < 3600: return f"{int(s // 60)} min"
        if s < 86400: return f"{int(s // 3600)} ghante"
        if s < 86400 * 30: return f"{int(s // 86400)} din"
        return time.strftime("%d %b %Y", time.localtime(t))

    def show_clips(self):
        if self.clipwin:
            if self.clipopen: self.hide_clips(); return
            self.clipwin.deiconify(); self.clipwin.lift(); self.clipwin.focus_force(); self.clipopen = True; self.fill(); self.sv.focus_set(); return
        BG, CARD, INK, MUT = "#0F1512", "#17201B", "#EEF3F0", "#8A968F"
        w = self.clipwin = tk.Toplevel(self.root); w.title("GS Notebook"); w.attributes("-topmost", True); w.configure(bg=BG)
        W_, H_ = 430, 580
        w.geometry(f"{W_}x{H_}+{max(0, self.w.x - W_ + int(80 * self.w.k))}+{max(0, self.w.y - 200)}")
        w.protocol("WM_DELETE_WINDOW", self.hide_clips)
        try:
            w.update_idletasks(); h = u32.GetParent(w.winfo_id())
            v = ctypes.c_int(1); ctypes.windll.dwmapi.DwmSetWindowAttribute(h, 20, ctypes.byref(v), 4)   # dark title bar
            v2 = ctypes.c_int(2); ctypes.windll.dwmapi.DwmSetWindowAttribute(h, 33, ctypes.byref(v2), 4)  # rounded (Win11)
        except Exception: pass
        tk.Label(w, text="Notebook", bg=BG, fg=INK, font=("Segoe UI Semibold", 15)).pack(anchor="w", padx=16, pady=(14, 0))
        tk.Label(w, text="Jo bhi copy kiya, sab yahan save hai", bg=BG, fg=MUT, font=("Segoe UI", 9)).pack(anchor="w", padx=16)
        self.q_var = tk.StringVar(); self.q_var.trace_add("write", lambda *a: self.fill())
        sf = tk.Frame(w, bg=CARD); sf.pack(fill="x", padx=14, pady=(10, 6))
        tk.Label(sf, text="\u2315", bg=CARD, fg=MUT, font=("Segoe UI", 11)).pack(side="left", padx=(10, 2))
        self.sv = tk.Entry(sf, textvariable=self.q_var, font=("Segoe UI", 10), relief="flat", bg=CARD, fg=INK, insertbackground=INK)
        self.sv.pack(fill="x", ipady=7, padx=(0, 10))
        self.tab = tk.StringVar(value="all")
        tb = tk.Frame(w, bg=BG); tb.pack(fill="x", padx=14)
        for k, lab in (("all", "Sab"), ("pin", "\U0001F4CC Pinned"), ("fav", "\u2605 Favorites")):
            tk.Radiobutton(tb, text=lab, value=k, variable=self.tab, command=self.fill, indicatoron=0, relief="flat", bd=0,
                           bg=CARD, fg=INK, selectcolor=GREEN, activebackground=CARD, activeforeground=INK,
                           font=("Segoe UI", 9), padx=12, pady=4).pack(side="left", padx=(0, 6), pady=4)
        st = ttk.Style(w); st.theme_use("clam")
        st.configure("N.Treeview", background=BG, fieldbackground=BG, foreground=INK, rowheight=34, borderwidth=0, font=("Segoe UI", 10))
        st.map("N.Treeview", background=[("selected", "#1E3A2A")], foreground=[("selected", "#FFFFFF")])
        st.layout("N.Treeview", [("N.Treeview.treearea", {"sticky": "nswe"})])
        st.configure("Vertical.TScrollbar", background=CARD, troughcolor=BG, bordercolor=BG, arrowcolor=MUT)
        fr = tk.Frame(w, bg=BG); fr.pack(fill="both", expand=True, padx=10, pady=4)
        self.tv = ttk.Treeview(fr, columns=("t", "w"), show="", style="N.Treeview", selectmode="browse")
        self.tv.column("t", width=300, anchor="w"); self.tv.column("w", width=80, anchor="e")
        sb = ttk.Scrollbar(fr, command=self.tv.yview); self.tv.configure(yscrollcommand=sb.set)
        self.tv.pack(side="left", fill="both", expand=True); sb.pack(side="right", fill="y")
        self.tv.tag_configure("odd", background="#121A16")
        self.tv.bind("<Double-1>", lambda e: self.use(True)); self.tv.bind("<Return>", lambda e: self.use(True))
        bt = tk.Frame(w, bg=BG); bt.pack(fill="x", padx=14, pady=10)
        for lab, fn in (("Paste", lambda: self.use(True)), ("Copy", lambda: self.use(False)), ("\U0001F4CC Pin", lambda: self.flag("pin")),
                        ("\u2605 Fav", lambda: self.flag("fav")), ("Delete", self.delete)):
            tk.Button(bt, text=lab, command=fn, relief="flat", bd=0, cursor="hand2", font=("Segoe UI", 9), padx=11, pady=5,
                      bg=GREEN if lab == "Paste" else CARD, fg="white" if lab == "Paste" else INK,
                      activebackground="#2A8A55" if lab == "Paste" else "#22302A", activeforeground="white").pack(side="left", padx=(0, 6))
        self.count = tk.Label(w, text="", bg=BG, fg=MUT, font=("Segoe UI", 8)); self.count.pack(pady=(0, 8))
        w.bind("<Escape>", lambda e: self.hide_clips()); w.bind("<Delete>", lambda e: self.delete())
        self.clipopen = True; self.fill(); self.sv.focus_set()

    def hide_clips(self):
        if self.clipwin: self.clipwin.withdraw()
        self.clipopen = False

    def fill(self):
        q, tab = self.q_var.get().lower(), self.tab.get()
        items = [c for c in self.clips if (tab == "all" or c[tab]) and (not q or q in c["text"].lower())]
        items.sort(key=lambda c: (not c["pin"], -c["t"]))
        self.shown = items[:800]
        self.tv.delete(*self.tv.get_children())
        for i, c in enumerate(self.shown):
            mark = ("\U0001F4CC " if c["pin"] else "") + ("\u2605 " if c["fav"] else "")
            self.tv.insert("", "end", iid=str(i), values=(mark + " ".join(c["text"].split())[:70], self.ago(c["t"])), tags=("odd",) if i % 2 else ())
        self.count.config(text=f"{len(self.clips)} cheezen save  \u2022  double-click = paste")

    def cur(self):
        s = self.tv.selection()
        return self.shown[int(s[0])] if s else (self.shown[0] if self.shown else None)

    def use(self, do_paste):
        c = self.cur()
        if not c: return
        self.root.clipboard_clear(); self.root.clipboard_append(c["text"]); self.root.update()
        if do_paste:
            self.hide_clips(); self.root.after(90, lambda: (self.back(), paste()))
        else: self.toast("Copied")

    def flag(self, k):
        c = self.cur()
        if c: c[k] = not c[k]; jsave(CLIP_F, self.clips); self.fill()

    def delete(self):
        c = self.cur()
        if c: self.clips.remove(c); jsave(CLIP_F, self.clips); self.fill()

    # ---------- settings ----------
    def settings(self):
        BG, CARD, INK, MUT = "#0F1512", "#17201B", "#EEF3F0", "#8A968F"
        w = tk.Toplevel(self.root); w.title("GS Voice - Settings"); w.geometry("460x400"); w.attributes("-topmost", True); w.configure(bg=BG)
        L = lambda t, fg=INK: tk.Label(w, text=t, bg=BG, fg=fg, font=("Segoe UI", 9), anchor="w")
        L("Groq API key (free)").pack(fill="x", padx=16, pady=(16, 3))
        kv = tk.StringVar(value=CFG["groq_key"])
        tk.Entry(w, textvariable=kv, show="\u2022", font=("Segoe UI", 10), bg=CARD, fg=INK, insertbackground=INK, relief="flat").pack(fill="x", padx=16, ipady=6)
        lk = L("Key yahan se lein: console.groq.com/keys", "#4ADE80"); lk.config(cursor="hand2"); lk.pack(fill="x", padx=16, pady=2)
        lk.bind("<Button-1>", lambda e: webbrowser.open("https://console.groq.com/keys"))
        auto = tk.BooleanVar(value=self.autostart_get())
        tk.Checkbutton(w, text="Windows ke saath khud start ho", variable=auto, bg=BG, fg=INK, selectcolor=CARD, activebackground=BG, activeforeground=INK).pack(anchor="w", padx=12, pady=(10, 0))
        live = tk.BooleanVar(value=bool(CFG.get("auto_live")))
        tk.Checkbutton(w, text="App khulte hi mic bhi khud ON ho jaye", variable=live, bg=BG, fg=INK, selectcolor=CARD, activebackground=BG, activeforeground=INK).pack(anchor="w", padx=12)
        L("Mere khaas alfaaz (naam, brands; comma se alag) - spelling sahi aayegi").pack(fill="x", padx=16, pady=(10, 3))
        wv = tk.StringVar(value=CFG.get("words", ""))
        tk.Entry(w, textvariable=wv, font=("Segoe UI", 10), bg=CARD, fg=INK, insertbackground=INK, relief="flat").pack(fill="x", padx=16, ipady=6)
        L("Mic: Ctrl+Alt+M   |   Notebook: Ctrl+Alt+V   |   Right-click = menu", MUT).pack(fill="x", padx=16, pady=8)
        def save():
            CFG["groq_key"] = kv.get().strip(); CFG["auto_live"] = live.get(); CFG["words"] = wv.get().strip(); jsave(CFG_F, CFG); self.autostart_set(auto.get()); w.destroy(); self.toast("Saved")
        tk.Button(w, text="Save", command=save, bg=GREEN, fg="white", relief="flat", bd=0, padx=18, pady=6, activebackground="#2A8A55").pack(pady=4)

    def autostart_get(self):
        try:
            import winreg
            winreg.QueryValueEx(winreg.OpenKey(winreg.HKEY_CURRENT_USER, r"Software\Microsoft\Windows\CurrentVersion\Run"), "GSVoice"); return True
        except Exception: return False

    def autostart_set(self, on):
        try:
            import winreg
            k = winreg.OpenKey(winreg.HKEY_CURRENT_USER, r"Software\Microsoft\Windows\CurrentVersion\Run", 0, winreg.KEY_SET_VALUE)
            if on: winreg.SetValueEx(k, "GSVoice", 0, winreg.REG_SZ, f'"{sys.executable}"')
            else:
                try: winreg.DeleteValue(k, "GSVoice")
                except FileNotFoundError: pass
        except Exception as ex: log("autostart", ex)

    def quit(self): self.rec.stop(); self.root.destroy()
    def run(self): self.root.mainloop()

PID_F = os.path.join(DIR, "pid.txt")

def takeover():
    """If an old/hung GS Voice is still running, close it so this one always opens."""
    m = k32.CreateMutexW(None, False, "GSVoiceSingle")
    if k32.GetLastError() != 183: return m
    try: old = int(open(PID_F).read().strip())
    except Exception: old = 0
    log("old instance running, pid", old)
    if old and old != os.getpid():
        os.system(f"taskkill /F /PID {old} >nul 2>&1")
    os.system('taskkill /F /IM GSVoice.exe /FI "PID ne %d" /FI "PID ne %d" >nul 2>&1' % (os.getpid(), os.getppid()))
    k32.CloseHandle(m); time.sleep(0.8)
    return k32.CreateMutexW(None, False, "GSVoiceSingle")

def fatal_box(text):
    try: u32.MessageBoxW(None, text, "GS Voice", 0x10 | 0x40000)
    except Exception: pass

if __name__ == "__main__":
    log("start v3", sys.executable)
    _mx = takeover()
    try:
        with open(PID_F, "w") as h: h.write(str(os.getpid()))
    except Exception: pass
    try: ctypes.windll.shcore.SetProcessDpiAwareness(1)
    except Exception: pass
    try:
        app = App()
        app.root.after(900, lambda: app.toast("GS Voice chal raha hai. Mic: click ya Ctrl+Alt+M", 3500))
        app.run()
    except Exception as ex:
        import traceback; tb = traceback.format_exc(); log("fatal", tb)
        fatal_box("GS Voice start nahi ho saka:\n\n" + str(ex)[:300] + "\n\nDetail: %APPDATA%\\GSVoice\\log.txt")

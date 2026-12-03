# GS Voice - floating mic that types Roman Urdu anywhere + clipboard manager (Windows 10/11)
import os, sys, json, time, wave, io, threading, queue, uuid, ctypes, audioop, webbrowser
import urllib.request, urllib.error
import tkinter as tk
from tkinter import ttk, messagebox

APP = "GS Voice"
DIR = os.path.join(os.environ.get("APPDATA", os.path.expanduser("~")), "GSVoice")
os.makedirs(DIR, exist_ok=True)
CFG_F, CLIP_F = os.path.join(DIR, "config.json"), os.path.join(DIR, "clipboard.json")
RATE, BLOCK = 16000, 480          # 30 ms blocks
GREEN, RED, AMBER, DARK = "#1F6B41", "#E5484D", "#F5A524", "#0E1310"

u32 = ctypes.windll.user32 if os.name == "nt" else None

def jload(f, d):
    try:
        with open(f, encoding="utf-8") as h: return json.load(h)
    except Exception: return d

def jsave(f, d):
    tmp = f + ".tmp"
    with open(tmp, "w", encoding="utf-8") as h: json.dump(d, h, ensure_ascii=False, indent=1)
    os.replace(tmp, f)

CFG = {"groq_key": "", "x": None, "y": None, "mic_hotkey": "<ctrl>+<alt>+m", "clip_hotkey": "<ctrl>+<alt>+v",
       "silence_ms": 700, "english_numbers": True}
CFG.update(jload(CFG_F, {}))

SYSTEM = """You convert speech transcripts into Roman Urdu, exactly the way Pakistanis type on WhatsApp.
Rules:
- Urdu/Hindi words -> Roman Urdu (Latin letters), common spellings: mein, hai, hain, kya, nahi, acha, theek, kar, raha, wala, bhai, yaar, kyun, abhi, zaroor.
- Words the speaker said in ENGLISH stay in correct English spelling: two (not "do"/"too"), website, order, product, mobile, price, please, ok, sorry, meeting. Never write English words phonetically.
- Numbers: if spoken in English write the English word or digits as natural ("two", "500", "10 dollars"); if spoken in Urdu write Roman Urdu ("do", "teen", "pachaas"). Prices, phone numbers, quantities, years -> digits.
- Spoken commands: "full stop" -> ".", "comma" -> ",", "question mark"/"sawal ka nishan" -> "?", "new line"/"nayi line"/"agli line" -> a line break.
- Fix obvious recognition mistakes, add light natural punctuation. Do not translate, do not summarise, do not answer questions, do not add anything.
- Output ONLY the converted text, no quotes, no notes. If the input is empty noise, output nothing."""

# ---------------- Groq ----------------
def _post(url, body, ctype, timeout=30):
    req = urllib.request.Request(url, data=body, method="POST",
        headers={"Authorization": "Bearer " + CFG["groq_key"].strip(), "Content-Type": ctype, "User-Agent": "GSVoice/1.0"})
    with urllib.request.urlopen(req, timeout=timeout) as r: return json.loads(r.read().decode("utf-8"))

def transcribe(wav):
    b = "----gs" + uuid.uuid4().hex
    parts = []
    def field(n, v): parts.append(f'--{b}\r\nContent-Disposition: form-data; name="{n}"\r\n\r\n{v}\r\n'.encode())
    field("model", "whisper-large-v3"); field("language", "ur"); field("temperature", "0"); field("response_format", "json")
    field("prompt", "Bhai, ye order kal tak ship kar dena. Website par two products add karo, price 500 rupay hai. OK, theek hai.")
    parts.append(f'--{b}\r\nContent-Disposition: form-data; name="file"; filename="a.wav"\r\nContent-Type: audio/wav\r\n\r\n'.encode() + wav + b"\r\n")
    parts.append(f"--{b}--\r\n".encode())
    return _post("https://api.groq.com/openai/v1/audio/transcriptions", b"".join(parts), "multipart/form-data; boundary=" + b).get("text", "").strip()

MODELS = ["openai/gpt-oss-120b", "openai/gpt-oss-20b", "qwen/qwen3.8-27b", "llama-3.3-70b-versatile"]
_mi = [0]

def roman(text, context):
    msg = [{"role": "system", "content": SYSTEM}]
    if context: msg.append({"role": "user", "content": "(Previous text, for context only, do not repeat it): " + context[-300:]})
    msg.append({"role": "user", "content": text})
    last = None
    while _mi[0] < len(MODELS):
        m = MODELS[_mi[0]]
        body = {"model": m, "temperature": 0, "max_completion_tokens": 1200, "messages": msg}
        if "gpt-oss" in m: body["reasoning_effort"] = "low"
        try:
            r = _post("https://api.groq.com/openai/v1/chat/completions", json.dumps(body).encode(), "application/json")
            return (r["choices"][0]["message"].get("content") or "").strip().strip('"')
        except urllib.error.HTTPError as ex:
            last = ex
            if ex.code in (400, 403, 404): _mi[0] += 1; continue   # model not available -> next one
            raise
    _mi[0] = 0
    raise last

JUNK = {"", ".", "thank you.", "thanks for watching!", "شکریہ", "you"}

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

# ---------------- recorder ----------------
class Recorder:
    def __init__(self, out):
        self.out, self.on, self.th = out, False, None
        self.level = 0.0
    def start(self):
        if self.on: return
        self.on = True
        self.th = threading.Thread(target=self.run, daemon=True); self.th.start()
    def stop(self): self.on = False
    def run(self):
        import sounddevice as sd
        pre, seg, speaking, silent, noise = [], [], False, 0, None
        cal, maxb = [], int(15000 / 30)
        try:
            with sd.RawInputStream(samplerate=RATE, channels=1, dtype="int16", blocksize=BLOCK) as st:
                while self.on:
                    data, _ = st.read(BLOCK); data = bytes(data)
                    e = audioop.rms(data, 2)
                    self.level = min(1.0, e / 3000)
                    if noise is None:
                        cal.append(e)
                        if len(cal) >= 12: noise = max(80, sorted(cal)[len(cal) // 2])
                        continue
                    thr = max(noise * 2.6, 260)
                    if not speaking:
                        pre.append(data); pre = pre[-10:]
                        if e > thr: speaking, seg, silent = True, pre[:], 0
                        else: noise = noise * 0.97 + e * 0.03
                    else:
                        seg.append(data)
                        silent = silent + 1 if e < thr * 0.8 else 0
                        if silent * 30 >= CFG["silence_ms"] or len(seg) >= maxb:
                            self.flush(seg); speaking, seg, pre = False, [], []
                if speaking and seg: self.flush(seg)
        except Exception as ex:
            self.out.put(("error", "Mic error: " + str(ex)))
        self.level = 0
    def flush(self, seg):
        if len(seg) * 30 < 450: return
        buf = io.BytesIO()
        with wave.open(buf, "wb") as w:
            w.setnchannels(1); w.setsampwidth(2); w.setframerate(RATE); w.writeframes(b"".join(seg))
        self.out.put(("audio", buf.getvalue()))

# ---------------- app ----------------
class App:
    def __init__(self):
        self.root = tk.Tk(); self.root.withdraw()
        self.q, self.ui = queue.Queue(), queue.Queue()
        self.rec = Recorder(self.q)
        self.state, self.ctx, self.busy = "idle", "", 0
        self.clips = jload(CLIP_F, [])
        self.own_clip, self.seq = None, 0
        self.prev_fg = None
        self.build_bubble()
        self.clipwin = None
        threading.Thread(target=self.worker, daemon=True).start()
        self.hotkeys()
        self.root.after(100, self.pump)
        self.root.after(700, self.watch_clip)
        self.root.after(300, self.track_fg)
        if not CFG["groq_key"]: self.root.after(400, self.settings)

    # bubble
    def build_bubble(self):
        S = 64
        w = self.b = tk.Toplevel(self.root)
        w.overrideredirect(True); w.attributes("-topmost", True)
        w.config(bg="#ff00ff"); w.attributes("-transparentcolor", "#ff00ff")
        sw, sh = w.winfo_screenwidth(), w.winfo_screenheight()
        x = CFG["x"] if CFG["x"] is not None else sw - 110
        y = CFG["y"] if CFG["y"] is not None else sh // 2
        w.geometry(f"{S}x{S}+{x}+{y}")
        c = self.c = tk.Canvas(w, width=S, height=S, bg="#ff00ff", highlightthickness=0); c.pack()
        self.ring = c.create_oval(2, 2, S - 2, S - 2, outline="", width=3)
        self.dot = c.create_oval(8, 8, S - 8, S - 8, fill=GREEN, outline="")
        self.ico = c.create_text(S / 2, S / 2, text="\U0001F399", font=("Segoe UI Emoji", 18), fill="white")
        c.bind("<ButtonPress-1>", self.down); c.bind("<B1-Motion>", self.drag); c.bind("<ButtonRelease-1>", self.up)
        c.bind("<Button-3>", self.menu)
        self.m = tk.Menu(w, tearoff=0)
        self.m.add_command(label="Mic on / off    Ctrl+Alt+M", command=self.toggle)
        self.m.add_command(label="Clipboard        Ctrl+Alt+V", command=self.show_clips)
        self.m.add_separator()
        self.m.add_command(label="Settings", command=self.settings)
        self.m.add_command(label="Quit", command=self.quit)
        w.update_idletasks()
        if u32:
            hwnd = u32.GetParent(w.winfo_id())
            st = u32.GetWindowLongW(hwnd, -20)
            u32.SetWindowLongW(hwnd, -20, st | 0x08000000 | 0x00000080 | 0x00000008)  # NOACTIVATE|TOOLWINDOW|TOPMOST
        self.tip = None
        self.anim()

    def down(self, e): self.dx, self.dy, self.moved = e.x_root, e.y_root, False; self.ox, self.oy = self.b.winfo_x(), self.b.winfo_y()
    def drag(self, e):
        if abs(e.x_root - self.dx) + abs(e.y_root - self.dy) > 4: self.moved = True
        if self.moved: self.b.geometry(f"+{self.ox + e.x_root - self.dx}+{self.oy + e.y_root - self.dy}")
    def up(self, e):
        if self.moved:
            CFG["x"], CFG["y"] = self.b.winfo_x(), self.b.winfo_y(); jsave(CFG_F, CFG)
        else: self.toggle()
    def menu(self, e): self.m.tk_popup(e.x_root, e.y_root)

    def anim(self):
        t = time.time()
        if self.state == "on":
            col = RED; lv = self.rec.level
            pad = 2 + int(4 * (1 - lv))
            self.c.coords(self.ring, pad, pad, 64 - pad, 64 - pad)
            self.c.itemconfig(self.ring, outline="#FF8A8D" if lv > 0.08 else "#F3B0B2")
        else:
            col = GREEN; self.c.itemconfig(self.ring, outline="")
        if self.busy: col = AMBER if self.state != "on" else col; self.c.itemconfig(self.ring, outline=AMBER, dash=(4, 4) if int(t * 4) % 2 else (2, 6))
        else: self.c.itemconfig(self.ring, dash=())
        self.c.itemconfig(self.dot, fill=col)
        self.root.after(60, self.anim)

    def toast(self, text, ms=2200):
        if self.tip: self.tip.destroy()
        t = self.tip = tk.Toplevel(self.root); t.overrideredirect(True); t.attributes("-topmost", True)
        tk.Label(t, text=text, bg=DARK, fg="white", font=("Segoe UI", 9), padx=10, pady=6, wraplength=260, justify="left").pack()
        t.update_idletasks()
        x = max(0, self.b.winfo_x() - t.winfo_width() - 8); y = self.b.winfo_y() + 18
        t.geometry(f"+{x}+{y}")
        if u32:
            h = u32.GetParent(t.winfo_id()); u32.SetWindowLongW(h, -20, u32.GetWindowLongW(h, -20) | 0x08000000 | 0x00000080)
        t.after(ms, lambda: (t.destroy(), setattr(self, "tip", None)) if self.tip is t else None)

    def toggle(self):
        if not CFG["groq_key"]: self.settings(); return
        if self.state == "on":
            self.state = "idle"; self.rec.stop(); self.toast("Mic off")
        else:
            self.prev_fg = u32.GetForegroundWindow() if u32 else None
            self.state = "on"; self.ctx = ""; self.rec.start(); self.toast("Boliye... (dobara click = band)")

    # speech worker (background thread)
    def worker(self):
        while True:
            kind, data = self.q.get()
            if kind == "error": self.ui.put(("toast", data)); continue
            self.busy += 1
            try:
                raw = transcribe(data)
                if raw.lower() in JUNK or len(raw) < 2: continue
                out = roman(raw, self.ctx)
                if out:
                    self.ctx += " " + out
                    self.ui.put(("type", out))
            except urllib.error.HTTPError as ex:
                try: det = json.loads(ex.read().decode()).get("error", {}).get("message", "")[:90]
                except Exception: det = ""
                msg = "API key galat hai, Settings mein theek karein" if ex.code == 401 else ("Limit poori, 1 minute ruk kar bolein" if ex.code == 429 else f"Error {ex.code}: {det}")
                self.ui.put(("toast", msg))
            except Exception as ex:
                self.ui.put(("toast", "Internet / error: " + str(ex)[:80]))
            finally:
                self.busy -= 1

    def pump(self):
        try:
            while True:
                k, v = self.ui.get_nowait()
                if k == "toast": self.toast(v, 3500)
                elif k == "type":
                    self.back()
                    type_text(v + " ")
                elif k == "toggle": self.toggle()
                elif k == "clips": self.show_clips()
        except queue.Empty: pass
        self.root.after(60, self.pump)

    def mine(self, h):
        if not u32 or not h: return True
        pid = ctypes.c_ulong(); u32.GetWindowThreadProcessId(h, ctypes.byref(pid))
        return pid.value == os.getpid()

    def track_fg(self):
        if u32:
            h = u32.GetForegroundWindow()
            if h and not self.mine(h): self.last_ext = h
        self.root.after(250, self.track_fg)

    def back(self):
        if u32 and self.mine(u32.GetForegroundWindow()) and getattr(self, "last_ext", None):
            u32.SetForegroundWindow(self.last_ext); time.sleep(0.05)

    def hotkeys(self):
        try:
            self.hk = GlobalHotKeys({CFG["mic_hotkey"]: lambda: self.ui.put(("toggle", 1)),
                                     CFG["clip_hotkey"]: lambda: self.ui.put(("clips", 1))})
            self.hk.daemon = True; self.hk.start()
        except Exception as ex: print("hotkey", ex)

    # ---------- clipboard ----------
    def watch_clip(self):
        try:
            s = u32.GetClipboardSequenceNumber() if u32 else 0
            if s != self.seq:
                self.seq = s
                t = self.root.clipboard_get()
                if t and t.strip() and t != self.own_clip: self.add_clip(t)
        except Exception: pass
        self.root.after(600, self.watch_clip)

    def add_clip(self, t):
        for c in self.clips:
            if c["text"] == t:
                self.clips.remove(c); c["t"] = time.time(); self.clips.insert(0, c); break
        else:
            self.clips.insert(0, {"text": t, "t": time.time(), "pin": False, "fav": False})
        keep, n = [], 0
        for c in self.clips:
            if c["pin"] or c["fav"]: keep.append(c)
            elif n < 300: keep.append(c); n += 1
        self.clips = keep; jsave(CLIP_F, self.clips)
        if self.clipwin: self.fill()

    def show_clips(self):
        self.clip_prev = u32.GetForegroundWindow() if u32 else None
        if self.clipwin:
            self.clipwin.deiconify(); self.clipwin.lift(); self.clipwin.focus_force(); self.sv.focus_set(); return
        w = self.clipwin = tk.Toplevel(self.root); w.title(APP + " - Clipboard"); w.geometry("420x540"); w.attributes("-topmost", True)
        w.configure(bg="#F4F6F5"); w.protocol("WM_DELETE_WINDOW", w.withdraw)
        top = tk.Frame(w, bg="#F4F6F5"); top.pack(fill="x", padx=10, pady=(10, 4))
        self.q_var = tk.StringVar(); self.q_var.trace_add("write", lambda *a: self.fill())
        self.sv = tk.Entry(top, textvariable=self.q_var, font=("Segoe UI", 10), relief="flat"); self.sv.pack(fill="x", ipady=5)
        self.tab = tk.StringVar(value="all")
        tb = tk.Frame(w, bg="#F4F6F5"); tb.pack(fill="x", padx=10)
        for k, lab in (("all", "Sab"), ("pin", "\U0001F4CC Pinned"), ("fav", "\u2B50 Favorites")):
            tk.Radiobutton(tb, text=lab, value=k, variable=self.tab, command=self.fill, indicatoron=0, relief="flat",
                           bg="#E3E8E5", selectcolor="#CDE8D6", font=("Segoe UI", 9), padx=10, pady=3, bd=0).pack(side="left", padx=(0, 6), pady=4)
        fr = tk.Frame(w); fr.pack(fill="both", expand=True, padx=10)
        self.lb = tk.Listbox(fr, font=("Segoe UI", 10), activestyle="none", relief="flat", selectbackground="#CDE8D6",
                             selectforeground=DARK, highlightthickness=0, bd=0)
        sb = ttk.Scrollbar(fr, command=self.lb.yview); self.lb.config(yscrollcommand=sb.set)
        self.lb.pack(side="left", fill="both", expand=True); sb.pack(side="right", fill="y")
        self.lb.bind("<Double-Button-1>", lambda e: self.use(True)); self.lb.bind("<Return>", lambda e: self.use(True))
        bt = tk.Frame(w, bg="#F4F6F5"); bt.pack(fill="x", padx=10, pady=8)
        for lab, fn in (("Paste", lambda: self.use(True)), ("Copy", lambda: self.use(False)), ("\U0001F4CC Pin", lambda: self.flag("pin")),
                        ("\u2B50 Fav", lambda: self.flag("fav")), ("Delete", self.delete)):
            tk.Button(bt, text=lab, command=fn, relief="flat", bg=GREEN if lab == "Paste" else "#E3E8E5",
                      fg="white" if lab == "Paste" else DARK, font=("Segoe UI", 9), padx=8, pady=3, bd=0).pack(side="left", padx=(0, 5))
        tk.Label(w, text="Double-click = jahan cursor tha wahan paste", bg="#F4F6F5", fg="#6B746F", font=("Segoe UI", 8)).pack(pady=(0, 6))
        w.bind("<Escape>", lambda e: w.withdraw()); w.bind("<Delete>", lambda e: self.delete())
        self.fill(); self.sv.focus_set()

    def view(self):
        q, tab = self.q_var.get().lower(), self.tab.get()
        items = [c for c in self.clips if (tab == "all" or c[tab]) and (not q or q in c["text"].lower())]
        items.sort(key=lambda c: (not c["pin"], -c["t"]))
        return items

    def fill(self):
        self.shown = self.view(); self.lb.delete(0, "end")
        for c in self.shown:
            mark = ("\U0001F4CC " if c["pin"] else "") + ("\u2B50 " if c["fav"] else "")
            self.lb.insert("end", mark + " ".join(c["text"].split())[:90])

    def cur(self):
        s = self.lb.curselection()
        return self.shown[s[0]] if s else (self.shown[0] if self.shown else None)

    def use(self, do_paste):
        c = self.cur()
        if not c: return
        self.own_clip = None
        self.root.clipboard_clear(); self.root.clipboard_append(c["text"]); self.root.update()
        if do_paste:
            self.clipwin.withdraw()
            self.root.after(80, lambda: (self.back(), paste()))
        else: self.toast("Copied")

    def flag(self, k):
        c = self.cur()
        if c: c[k] = not c[k]; jsave(CLIP_F, self.clips); self.fill()

    def delete(self):
        c = self.cur()
        if c: self.clips.remove(c); jsave(CLIP_F, self.clips); self.fill()

    # ---------- settings ----------
    def settings(self):
        w = tk.Toplevel(self.root); w.title(APP + " - Settings"); w.geometry("440x300"); w.attributes("-topmost", True); w.configure(bg="#F4F6F5")
        L = lambda t, **k: tk.Label(w, text=t, bg="#F4F6F5", fg=DARK, font=("Segoe UI", 9), **k)
        L("Groq API key (free):", anchor="w").pack(fill="x", padx=14, pady=(14, 2))
        kv = tk.StringVar(value=CFG["groq_key"]); tk.Entry(w, textvariable=kv, show="\u2022", font=("Segoe UI", 10)).pack(fill="x", padx=14, ipady=4)
        lk = L("Key yahan se lein: console.groq.com/keys", cursor="hand2", anchor="w"); lk.config(fg=GREEN); lk.pack(fill="x", padx=14)
        lk.bind("<Button-1>", lambda e: webbrowser.open("https://console.groq.com/keys"))
        L("Pause (ms) jitni der chup rehne par likhe:", anchor="w").pack(fill="x", padx=14, pady=(12, 2))
        sv = tk.IntVar(value=CFG["silence_ms"]); tk.Scale(w, from_=400, to=1500, resolution=50, orient="horizontal", variable=sv, bg="#F4F6F5", highlightthickness=0).pack(fill="x", padx=14)
        auto = tk.BooleanVar(value=self.autostart_get())
        tk.Checkbutton(w, text="Windows ke saath khud start ho", variable=auto, bg="#F4F6F5").pack(anchor="w", padx=10)
        L("Mic: Ctrl+Alt+M  |  Clipboard: Ctrl+Alt+V  |  Right-click button = menu", anchor="w").pack(fill="x", padx=14, pady=6)
        def save():
            CFG["groq_key"], CFG["silence_ms"] = kv.get().strip(), int(sv.get()); jsave(CFG_F, CFG); self.autostart_set(auto.get())
            w.destroy(); self.toast("Saved")
        tk.Button(w, text="Save", command=save, bg=GREEN, fg="white", relief="flat", padx=14, pady=4).pack(pady=4)

    def autostart_get(self):
        try:
            import winreg
            k = winreg.OpenKey(winreg.HKEY_CURRENT_USER, r"Software\Microsoft\Windows\CurrentVersion\Run")
            winreg.QueryValueEx(k, "GSVoice"); return True
        except Exception: return False

    def autostart_set(self, on):
        try:
            import winreg
            k = winreg.OpenKey(winreg.HKEY_CURRENT_USER, r"Software\Microsoft\Windows\CurrentVersion\Run", 0, winreg.KEY_SET_VALUE)
            if on: winreg.SetValueEx(k, "GSVoice", 0, winreg.REG_SZ, f'"{sys.executable}"')
            else:
                try: winreg.DeleteValue(k, "GSVoice")
                except FileNotFoundError: pass
        except Exception: pass

    def quit(self):
        self.rec.stop(); self.root.destroy()

    def run(self): self.root.mainloop()

if __name__ == "__main__":
    if u32:
        ctypes.windll.kernel32.CreateMutexW(None, False, "GSVoiceSingle")
        if ctypes.windll.kernel32.GetLastError() == 183: sys.exit(0)
        try: ctypes.windll.shcore.SetProcessDpiAwareness(1)
        except Exception: pass
    App().run()

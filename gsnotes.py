# GS Notes - personal diary, reminders, notes, content planner (Windows)
import os, sys, json, time, threading, datetime, shutil, webbrowser, ctypes, subprocess
import webview

APP = "GS Notes"
DIR = os.path.join(os.environ.get("APPDATA", os.path.expanduser("~")), "GSNotes")
BK = os.path.join(DIR, "backups")
os.makedirs(BK, exist_ok=True)
DATA, FIRED, LOG = (os.path.join(DIR, n) for n in ("data.json", "fired.json", "log.txt"))
BASE = getattr(sys, "_MEIPASS", os.path.dirname(os.path.abspath(__file__)))
lock = threading.Lock()

def log(*a):
    try:
        with open(LOG, "a", encoding="utf-8") as h: h.write(time.strftime("%m-%d %H:%M:%S ") + " ".join(map(str, a)) + "\n")
    except Exception: pass

def jload(f, d):
    try:
        with open(f, encoding="utf-8") as h: return json.load(h)
    except Exception: return d

def jsave(f, d):
    tmp = f + ".tmp"
    with open(tmp, "w", encoding="utf-8") as h: json.dump(d, h, ensure_ascii=False)
    os.replace(tmp, f)

STATE = {"data": jload(DATA, None)}
main = None
popups = {}

def daily_backup():
    if not os.path.exists(DATA): return
    name = os.path.join(BK, "data-" + time.strftime("%Y-%m-%d") + ".json")
    if not os.path.exists(name): shutil.copy2(DATA, name)
    olds = sorted(f for f in os.listdir(BK) if f.startswith("data-"))
    for f in olds[:-7]:
        try: os.remove(os.path.join(BK, f))
        except Exception: pass

class Api:
    def load(self): return STATE["data"]
    def save(self, d):
        with lock:
            STATE["data"] = d; jsave(DATA, d)
        return True
    def open_url(self, u):
        if u and not u.startswith("http"): u = "https://" + u
        webbrowser.open(u)
    def copy(self, t):
        subprocess.run(["clip"], input=t.encode("utf-16-le"), creationflags=0x08000000); return True
    def open_folder(self): os.startfile(DIR)
    def export_backup(self):
        r = main.create_file_dialog(webview.SAVE_DIALOG, directory=os.path.expanduser("~\\Desktop"),
                                    save_filename="GSNotes-backup-" + time.strftime("%Y-%m-%d") + ".json")
        if not r: return ""
        p = r if isinstance(r, str) else r[0]
        jsave(p, STATE["data"] or {}); return os.path.basename(p)
    def import_backup(self):
        r = main.create_file_dialog(webview.OPEN_DIALOG, file_types=("Backup (*.json)",))
        if not r: return False
        d = jload(r[0], None)
        if not d or "sections" not in d: return False
        if os.path.exists(DATA): shutil.copy2(DATA, os.path.join(BK, "before-import-" + time.strftime("%Y%m%d-%H%M%S") + ".json"))
        self.save(d); return True
    def autostart_get(self):
        try:
            import winreg
            winreg.QueryValueEx(winreg.OpenKey(winreg.HKEY_CURRENT_USER, r"Software\Microsoft\Windows\CurrentVersion\Run"), "GSNotes"); return True
        except Exception: return False
    def autostart_set(self, on):
        try:
            import winreg
            k = winreg.OpenKey(winreg.HKEY_CURRENT_USER, r"Software\Microsoft\Windows\CurrentVersion\Run", 0, winreg.KEY_SET_VALUE)
            if on: winreg.SetValueEx(k, "GSNotes", 0, winreg.REG_SZ, f'"{sys.executable}" --tray')
            else:
                try: winreg.DeleteValue(k, "GSNotes")
                except FileNotFoundError: pass
        except Exception as ex: log("autostart", ex)
        return self.autostart_get()
    # popup actions
    def rem_action(self, rid, action):
        with lock:
            d = STATE["data"] or {}
            for it in d.get("items", []):
                if it.get("id") == rid:
                    if action == "done":
                        rep = it.get("rep", "none")
                        if rep in ("daily", "weekly", "monthly"): it["at"] = next_at(it["at"], rep)
                        else: it["done"] = True
                    elif action == "snooze":
                        t = datetime.datetime.now() + datetime.timedelta(minutes=10)
                        it["at"] = t.strftime("%Y-%m-%dT%H:%M")
                    break
            jsave(DATA, d)
        w = popups.pop(rid, None)
        if w:
            try: w.destroy()
            except Exception: pass
        push_reload()
    def show_main(self, rid=None):
        show(); 
        try: main.evaluate_js("GS.go('reminders')")
        except Exception: pass
        self.rem_action(rid, "none")

def next_at(at, rep):
    d = datetime.datetime.strptime(at, "%Y-%m-%dT%H:%M"); now = datetime.datetime.now()
    while d <= now:
        if rep == "daily": d += datetime.timedelta(days=1)
        elif rep == "weekly": d += datetime.timedelta(days=7)
        else:
            m = d.month + 1; y = d.year + (m > 12); m = (m - 1) % 12 + 1
            day = min(d.day, [31, 29 if y % 4 == 0 else 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1])
            d = d.replace(year=y, month=m, day=day)
    return d.strftime("%Y-%m-%dT%H:%M")

def push_reload():
    try: main.evaluate_js("GS.reload()")
    except Exception as ex: log("reload", ex)

API = Api()

POP = """<!doctype html><html><head><meta charset=utf-8><style>
*{margin:0;box-sizing:border-box}body{font-family:'Segoe UI Variable Text','Segoe UI',sans-serif;background:#0F1512;color:#ECF2EE;padding:16px 18px;height:100vh;display:flex;flex-direction:column;border:1px solid rgba(52,211,153,.35);border-radius:0;-webkit-user-select:none;overflow:hidden}
.t{display:flex;gap:10px;align-items:center;font-size:11px;letter-spacing:1px;text-transform:uppercase;color:#34D399;font-weight:600}
.b{font-size:12px;width:9px;height:9px;border-radius:50%;background:#34D399;box-shadow:0 0 0 4px rgba(52,211,153,.18);animation:p 1.2s infinite}
@keyframes p{50%{box-shadow:0 0 0 8px rgba(52,211,153,.05)}}
h1{font-size:16px;font-weight:600;margin:10px 0 3px;line-height:1.3;max-height:42px;overflow:hidden}p{color:#8C9A92;font-size:12px;flex:1}
.a{display:flex;gap:8px}button{flex:1;border:0;border-radius:9px;padding:8px;font:inherit;font-size:12.5px;font-weight:600;cursor:pointer;background:#19221D;color:#ECF2EE}
button.k{background:#34D399;color:#04140C}button:hover{filter:brightness(1.12)}
</style></head><body><div class=t><span class=b></span>Reminder · %WHEN%</div><h1>%TITLE%</h1><p>%NOTE%</p>
<div class=a><button onclick="pywebview.api.rem_action('%ID%','snooze')">10 min baad</button><button onclick="pywebview.api.show_main('%ID%')">Kholein</button><button class=k onclick="pywebview.api.rem_action('%ID%','done')">✓ Ho gaya</button></div></body></html>"""

def esc(s): return (s or "").replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;").replace("'", "&#39;")

def popup(it, idx):
    try:
        u32 = ctypes.windll.user32
        sw, sh = u32.GetSystemMetrics(0), u32.GetSystemMetrics(1)
    except Exception: sw, sh = 1366, 768
    w, h = 360, 168
    t = it["at"][11:16]; hh, mm = int(t[:2]), t[3:]
    html = (POP.replace("%WHEN%", f"{(hh % 12) or 12}:{mm} {'PM' if hh >= 12 else 'AM'}").replace("%TITLE%", esc(it.get("title")))
            .replace("%NOTE%", esc(it.get("note", ""))).replace("%ID%", it["id"]))
    win = webview.create_window("Reminder", html=html, js_api=API, width=w, height=h, x=sw - w - 18, y=sh - h - 60 - idx * (h + 10),
                                frameless=True, on_top=True, resizable=False, focus=False, background_color="#0F1512")
    popups[it["id"]] = win
    try:
        import winsound
        winsound.PlaySound("SystemNotification", winsound.SND_ALIAS | winsound.SND_ASYNC)
    except Exception: pass

def reminder_loop():
    fired = jload(FIRED, {})
    while True:
        try:
            now = datetime.datetime.now().strftime("%Y-%m-%dT%H:%M")
            d = STATE["data"] or {}
            due = [i for i in d.get("items", []) if i.get("sec") == "reminders" and not i.get("done") and i.get("at")
                   and i["at"] <= now and fired.get(i["id"]) != i["at"] and i["at"] >= (datetime.datetime.now() - datetime.timedelta(days=2)).strftime("%Y-%m-%dT%H:%M")]
            for k, it in enumerate(due[:4]):
                fired[it["id"]] = it["at"]; popup(it, len(popups))
            if due:
                jsave(FIRED, fired)
            daily_backup()
        except Exception as ex: log("loop", ex)
        time.sleep(15)

def show():
    try: main.show(); main.restore()
    except Exception: pass
    try:
        u32 = ctypes.windll.user32; h = u32.FindWindowW(None, APP)
        if h: u32.ShowWindow(h, 9); u32.SetForegroundWindow(h)
    except Exception: pass

def tray():
    try:
        import pystray
        from PIL import Image, ImageDraw
        im = Image.new("RGBA", (64, 64), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
        d.rounded_rectangle((2, 2, 62, 62), radius=16, fill=(16, 185, 129, 255))
        try: d.text((13, 16), "GS", fill=(4, 20, 12, 255), font_size=28)
        except Exception: pass
        def quit_(icon, _):
            icon.stop(); os._exit(0)
        def quick(icon, _):
            show(); main.evaluate_js("GS.quick()")
        icon = pystray.Icon("GSNotes", im, APP, menu=pystray.Menu(
            pystray.MenuItem("Kholein", lambda i, _: show(), default=True),
            pystray.MenuItem("Quick note (Ctrl+Alt+N)", quick),
            pystray.MenuItem("Band karein", quit_)))
        icon.run_detached()
    except Exception as ex: log("tray", ex)

def hotkey():
    try:
        from pynput.keyboard import GlobalHotKeys
        def q():
            show(); time.sleep(0.15); main.evaluate_js("GS.quick()")
        h = GlobalHotKeys({"<ctrl>+<alt>+n": lambda: threading.Thread(target=q, daemon=True).start()})
        h.daemon = True; h.start()
    except Exception as ex: log("hotkey", ex)

def on_closing():
    main.hide(); return False

def started():
    threading.Thread(target=reminder_loop, daemon=True).start()
    tray(); hotkey()

if __name__ == "__main__":
    k32 = ctypes.windll.kernel32
    k32.CreateMutexW(None, False, "GSNotesSingle")
    if k32.GetLastError() == 183:
        h = ctypes.windll.user32.FindWindowW(None, APP)
        if h: ctypes.windll.user32.ShowWindow(h, 9); ctypes.windll.user32.SetForegroundWindow(h)
        sys.exit(0)
    try:
        with open(os.path.join(BASE, "ui.html"), encoding="utf-8") as f: html = f.read()
        main = webview.create_window(APP, html=html, js_api=API, width=1280, height=800, min_size=(900, 600), background_color="#0B0F0D", hidden="--tray" in sys.argv)
        main.events.closing += on_closing
        webview.start(started, gui="edgechromium", private_mode=False, storage_path=os.path.join(DIR, "web"))
    except Exception:
        import traceback; log("fatal", traceback.format_exc()); raise

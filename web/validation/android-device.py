"""Android emulator regression; CI-only APKs must never be distributed."""
import json
import subprocess
import time
import urllib.request
from pathlib import Path

import websocket

ROOT = Path(__file__).resolve().parents[2]
APP = json.loads((ROOT / "capacitor.config.json").read_text())["appId"]
APK = ROOT / "output" / "device"
PORT = 9223


def adb(*args):
    return subprocess.check_output(["adb", *map(str, args)], text=True).strip()


def wait(fn, seconds=60):
    end = time.monotonic() + seconds
    last = None
    while time.monotonic() < end:
        try:
            result = fn()
            if result:
                return result
        except Exception as exc:
            last = exc
        time.sleep(1)
    raise AssertionError(f"Timed out: {last}")


def launch():
    adb("shell", "am", "start", "-n", f"{APP}/.MainActivity")
    return wait(lambda: adb("shell", "pidof", APP))


class Page:
    def __init__(self):
        pid = launch().split()[0]
        adb("forward", f"tcp:{PORT}", f"localabstract:webview_devtools_remote_{pid}")

        def target():
            with urllib.request.urlopen(f"http://127.0.0.1:{PORT}/json", timeout=3) as response:
                return next((p["webSocketDebuggerUrl"] for p in json.load(response)
                             if p.get("type") == "page"), None)

        self.ws = websocket.create_connection(wait(target), timeout=15, suppress_origin=True)
        self.seq = 0
        wait(lambda: self.js("typeof state !== 'undefined' && typeof words !== 'undefined' && words.length >= 5530"))

    def command(self, method, params):
        self.seq += 1
        self.ws.send(json.dumps({"id": self.seq, "method": method, "params": params}))
        while True:
            response = json.loads(self.ws.recv())
            if response.get("id") == self.seq:
                if "error" in response:
                    raise AssertionError(response["error"])
                return response["result"]

    def js(self, expression):
        result = self.command("Runtime.evaluate", {
            "expression": expression, "returnByValue": True, "awaitPromise": True
        })
        if result.get("exceptionDetails"):
            raise AssertionError(result["exceptionDetails"])
        return result["result"].get("value")

    def click(self, selector):
        wait(lambda: self.js(f"!!document.querySelector({json.dumps(selector)})"))
        self.js(f"document.querySelector({json.dumps(selector)}).click()")

    def close(self):
        self.ws.close()
        adb("forward", "--remove", f"tcp:{PORT}")


def install(name, upgrade=False):
    args = ["install"]
    if upgrade:
        args.append("-r")
    assert "Success" in adb(*args, APK / name)


def check_progress(page, attempts):
    assert page.js("state.progress.financial.attempts") == attempts
    assert page.js("JSON.parse(localStorage.getItem(Migration.KEY)).progress.financial.attempts") == attempts


install("base-debug.apk")
adb("shell", "svc", "wifi", "disable")
adb("shell", "svc", "data", "disable")
page = Page()
assert page.js("location.protocol === 'https:' && location.hostname === 'localhost'")
assert page.js("typeof Capacitor !== 'undefined' && Capacitor.isNativePlatform()")
page.click("[data-view=library]")
page.js("""(()=>{const e=document.querySelector('#search');e.value='financial';
    e.dispatchEvent(new Event('input',{bubbles:true}));})()""")
wait(lambda: page.js("Array.from(document.querySelectorAll('#words .word-row')).some(e=>e.textContent.includes('financial'))"))
page.js("Array.from(document.querySelectorAll('#words .word-row')).find(e=>e.textContent.includes('financial')).click()")
wait(lambda: page.js("document.querySelector('#detail h2')?.textContent === 'financial'"))
page.js("Array.from(document.querySelectorAll('#detail button')).find(e=>e.textContent.includes('学习这个词')).click()")
wait(lambda: page.js("document.querySelector('#wl-word')?.textContent === 'financial'"))
page.click("#wl-reveal")
page.click("#wl-ratings button[data-wl-rating=good]")
check_progress(page, 1)
page.click("#wl-close")
page.click("#sheet-grabber")
page.click("[data-view=profile]")
page.click("#sheet-settings-tab")
page.js("Array.from(document.querySelectorAll('details.ww11-settings summary')).find(e=>e.textContent.includes('学习记录备份与恢复')).click()")
page.click("#backup-export")
# The native filesystem plugin must write a real backup before opening the share sheet.
backup = wait(lambda: adb("shell", "run-as", APP, "ls", "cache").splitlines()
              and next((name for name in adb("shell", "run-as", APP, "ls", "cache").splitlines()
                        if name.endswith(".wordworld-backup.json")), None))
content = json.loads(adb("shell", "run-as", APP, "cat", f"cache/{backup}"))
assert content["format"] == "word-world-backup"
assert content["state"]["progress"]["financial"]["attempts"] == 1
page.close()
adb("shell", "am", "force-stop", APP)
page = Page()
check_progress(page, 1)
page.close()
adb("shell", "am", "force-stop", APP)
install("upgrade-debug.apk", upgrade=True)
page = Page()
check_progress(page, 1)
page.close()
print("PASS offline learning, native JSON export, restart persistence and version-increasing upgrade", flush=True)

# Independently confirm the release build installs and launches with a test-only certificate.
adb("uninstall", APP)
install("test-release.apk")
launch()
assert APP in adb("shell", "dumpsys", "activity", "activities")
print("PASS release APK installation and activity launch (disposable CI certificate)", flush=True)

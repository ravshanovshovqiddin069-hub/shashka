import json, os, time, urllib.request

TOKEN = os.environ["BOT_TOKEN"]
APP_URL = os.environ["APP_URL"]  # index.html joylangan https manzil

def api(method, **data):
    req = urllib.request.Request(
        f"https://api.telegram.org/bot{TOKEN}/{method}",
        json.dumps(data).encode(), {"Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=60) as r:
        return json.load(r)["result"]

offset = 0
while True:
    try:
        for u in api("getUpdates", offset=offset, timeout=50):
            offset = u["update_id"] + 1
            m = u.get("message")
            if m and m["chat"]["type"] == "private" and m.get("text", "").startswith("/start"):
                api("sendMessage", chat_id=m["chat"]["id"],
                    text="Shashka 8x8 o'yiniga xush kelibsiz!",
                    reply_markup={"inline_keyboard": [[
                        {"text": "▶️ O'ynash", "web_app": {"url": APP_URL}}]]})
    except Exception as e:
        print("Xato:", type(e).__name__)
        time.sleep(3)

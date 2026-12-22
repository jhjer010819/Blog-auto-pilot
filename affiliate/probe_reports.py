"""값은 찍지 않는다. 형식과 앞뒤가 맞는지만 본다."""
import re, sys, urllib.parse
from datetime import date, timedelta
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from coupang import BASE_PATH, CoupangClient, CoupangError
c = CoupangClient.from_env()
end = date.today() - timedelta(days=1)
def get(name, start, end, sub="", page=0):
    p = {"startDate": f"{start:%Y%m%d}", "endDate": f"{end:%Y%m%d}", "page": str(page)}
    if sub: p["subId"] = sub
    return c._request("GET", f"{BASE_PATH}/reports/{name}", query=urllib.parse.urlencode(p)).get("data") or []
s = end - timedelta(days=28)
allr = get("commission", s, end)
shape = lambda v: type(v).__name__ + ":" + re.sub(r"\d", "9", str(v)) if isinstance(v, (int, str)) else type(v).__name__
print("PROBE date", {shape(r["date"]) for r in allr}, {k: type(v).__name__ for k, v in allr[0].items()})
print("PROBE subIds", {str(r["subId"]) for r in allr})
keys = [(r["date"], r["subId"]) for r in allr]
print("PROBE unique date+sub", len(keys) == len(set(keys)))
for sub in ("Kidgamemallow", "MallowWeb"):
    f = get("commission", s, end, sub)
    print("PROBE filter==group", sub, sum(r["click"] for r in f) == sum(r["click"] for r in allr if r["subId"] == sub), "filtered empty", not f)
clicks = get("clicks", s, end)
print("PROBE clicks total == commission total", sum(r["click"] for r in clicks) == sum(r["click"] for r in allr))
print("PROBE page1 empty", not get("commission", s, end, page=1))
o = get("orders", s, end)
print("PROBE order types", {k: type(v).__name__ for k, v in o[0].items()}, "gmv sum equal", sum(r["gmv"] for r in o) == sum(r["gmv"] for r in allr))
for days in (30, 60, 90):
    try: get("commission", end - timedelta(days=days), end); print("PROBE span", days, "OK")
    except CoupangError as e: print("PROBE span", days, "FAIL", e.message[:120])
try: print("PROBE Oct", "has" if get("commission", date(2026,10,1), date(2026,10,29)) else "empty")
except CoupangError as e: print("PROBE Oct FAIL", e.message[:120])

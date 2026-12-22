"""리포트 API가 열려 있는지만 본다. 공개 로그라 값은 찍지 않고 항목 이름만 찍는다."""
import sys, time, urllib.parse
from datetime import date, timedelta
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from coupang import BASE_PATH, CoupangClient, CoupangError

c = CoupangClient.from_env()
end = date.today() - timedelta(days=1)
start = end - timedelta(days=28)
for name in ("clicks", "orders", "cancels", "commission"):
    for sub in ("", "Naverjerry"):
        p = {"startDate": start.strftime("%Y%m%d"), "endDate": end.strftime("%Y%m%d"), "page": "0"}
        if sub:
            p["subId"] = sub
        try:
            d = c._request("GET", f"{BASE_PATH}/reports/{name}", query=urllib.parse.urlencode(p)).get("data")
            keys = sorted({k for r in d for k in r}) if isinstance(d, list) else type(d).__name__
            print("PROBE", name, sub or "(전체)", "OK", "자료 있음" if d else "빈 응답", keys, flush=True)
        except CoupangError as e:
            print("PROBE", name, sub or "(전체)", "FAIL", e.code, e.message[:150], flush=True)

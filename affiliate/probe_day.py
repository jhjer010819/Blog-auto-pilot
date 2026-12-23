"""어제 자료가 나왔는지만 본다. 값은 찍지 않는다."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from coupang import BASE_PATH, CoupangClient, CoupangError
c = CoupangClient.from_env()
for name in ("commission", "clicks"):
    try:
        d = c._request("GET", f"{BASE_PATH}/reports/{name}", query="startDate=20261220&endDate=20261223&page=0").get("data") or []
        print("PROBE", name, sorted({(r["date"], r["subId"]) for r in d}))
    except CoupangError as e:
        print("PROBE", name, "FAIL", e.code, e.message[:150])

"""닌텐도 게임 추천의 게임마다 쿠팡 파트너스 링크를 만든다.

- 게임 목록은 라이브 사이트의 games.json에서 읽는다.
- 게임마다 쿠팡 상품 검색으로 그 게임 상품(사진·이름·로켓배송)을 찾는다(affiliate/match.py).
  맞는 상품이 없으면 쿠팡 검색 결과로 가는 링크만 둔다.
- 검색 API는 호출 제한이 빡빡해서 한 번에 maxSearchesPerRun개만 검색하고, 나머지는 다음 실행에 이어 한다.
  제한에 걸리면 그 자리에서 멈추고 지금까지 만든 것만 저장한다.
- 상품은 refreshDays가 지나면 다시 검색한다(품절·판매 종료 대비).
- 결과: public/affiliate/kidgame.json  →  https://mymallow.cloud/affiliate/kidgame.json
  검토용 기록: affiliate/reports/kidgame-last-run.json (어떤 후보를 왜 뺐는지)

  python affiliate/build_kidgame.py            # 실제 생성(키 필요)
  python affiliate/build_kidgame.py --dry-run  # API를 부르지 않고 할 일만 보여 준다
"""

from __future__ import annotations

import argparse
import json
import re
import sys
import time
import urllib.request
from datetime import date, timedelta
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(Path(__file__).resolve().parent))
from coupang import CoupangClient, CoupangError, search_url  # noqa: E402
from match import MATCH_VERSION, pick  # noqa: E402

DISCLOSURE = "이 포스팅은 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다."


def load_json(path: Path, default):
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except FileNotFoundError:
        return default


def fetch_games(url: str) -> list[dict]:
    req = urllib.request.Request(url, headers={"User-Agent": "mymallow-affiliate-feed"})
    with urllib.request.urlopen(req, timeout=30) as res:
        games = json.loads(res.read().decode())
    if not isinstance(games, list) or not games:
        raise SystemExit("games.json이 비어 있습니다.")
    return games


def clean(text: str) -> str:
    return re.sub(r"\s+", " ", re.sub(r"[^0-9A-Za-z가-힣+&]", " ", text)).strip()


# config.json의 sites.kidgame.overrides: 게임 이름이 쿠팡 상품 이름과 다르게 적혀 못 찾는 게임만 손으로 맞춘다.
#   "keyword": 첫 검색어, "retry": 두 번째 검색어, "titles": 상품 이름과 맞춰 볼 이름을 더한다,
#   "exclude": 이 게임에서만 뺄 낱말(묶음 상품이 많은 게임).
OVERRIDES: dict[str, dict] = {}


def keyword_for(game: dict, prefix: str) -> str:
    override = OVERRIDES.get(game.get("id", ""), {})
    if override.get("keyword"):
        return clean(override["keyword"])
    title = (game.get("title") or game.get("store_title") or "").strip()
    return clean(f"{prefix} {title}")


def retry_keyword(game: dict) -> str:
    """첫 검색에서 못 찾았을 때 한 번 더 찾아볼 검색어."""
    override = OVERRIDES.get(game.get("id", ""), {})
    if override.get("retry"):
        return clean(override["retry"])
    title, store = game.get("title") or "", game.get("store_title") or ""
    if store and clean(store) != clean(title):
        return clean(f"{store} 스위치")
    return clean(f"{title} 스위치 게임")


def titles_for(game: dict) -> list[str]:
    extra = OVERRIDES.get(game.get("id", ""), {}).get("titles", [])
    return [t for t in (*extra, game.get("title"), game.get("store_title")) if t]


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--dry-run", action="store_true")
    args = parser.parse_args()

    config = load_json(ROOT / "affiliate" / "config.json", {})
    site = config["sites"]["kidgame"]
    OVERRIDES.update(site.get("overrides", {}))
    out_path = ROOT / site["output"]
    report_path = ROOT / "affiliate" / "reports" / "kidgame-last-run.json"
    sub_id = site.get("subId", "")
    budget = int(site.get("maxSearchesPerRun", 40))
    refresh_days = int(site.get("refreshDays", 21))
    today = date.today()
    previous_feed = load_json(out_path, {})
    previous = previous_feed.get("links", {})

    games = {g["id"]: g for g in fetch_games(site["gamesUrl"]) if g.get("id")}
    keywords = {gid: keyword_for(g, site.get("keywordPrefix", "")) for gid, g in games.items()}

    def same_setup(gid: str) -> bool:
        old = previous.get(gid)
        return bool(old) and old.get("keyword") == keywords[gid] and old.get("subId", "") == sub_id

    def search_due(gid: str) -> bool:
        old = previous.get(gid)
        if not same_setup(gid) or not old.get("searchedAt") or old.get("matchVersion") != MATCH_VERSION:
            return True
        return date.fromisoformat(old["searchedAt"]) + timedelta(days=refresh_days) <= today

    links = {gid: previous[gid] for gid in games if same_setup(gid)}
    need_fallback = [gid for gid in games if gid not in links]
    # 한 번도 검색 안 한 게임 먼저, 그다음 오래된 순서
    due = sorted((gid for gid in games if search_due(gid)), key=lambda gid: (links.get(gid, {}).get("searchedAt") or "", gid))
    print(f"게임 {len(games)}개: 새 링크 {len(need_fallback)}개, 검색할 차례 {len(due)}개(이번 실행 최대 {budget}개)")
    if args.dry_run:
        for gid in due[:budget][:20]:
            print(f"  {gid}: {keywords[gid]}")
        return 0

    client = CoupangClient.from_env()
    report: dict = {"date": today.isoformat(), "searched": {}, "stoppedBy": None}

    # 1) 링크가 아예 없는 게임은 검색 결과 링크부터 만든다(딥링크는 한 번에 10개씩이라 싸다).
    if need_fallback:
        urls = {gid: search_url(keywords[gid]) for gid in need_fallback}
        made = client.deeplinks(list(urls.values()), sub_id=sub_id)
        for gid, url in urls.items():
            if url in made:
                links[gid] = {"url": made[url], "keyword": keywords[gid], "subId": sub_id}

    # 2) 상품 검색은 제한 안에서만.
    others = {gid: titles_for(g) for gid, g in games.items()}
    used = 0
    for gid in due:
        if used >= budget:
            break
        tried = [keywords[gid], retry_keyword(games[gid])]
        best, candidates, keyword = None, [], tried[0]
        try:
            for keyword in tried:
                used += 1
                products = client.search(keyword, limit=10, sub_id=sub_id)
                banned = [w.lower() for w in OVERRIDES.get(gid, {}).get("exclude", [])]
                if banned:
                    products = [p for p in products if not any(w in str(p.get("productName") or "").lower() for w in banned)]
                best, candidates = pick(products, others[gid], [t for o, t in others.items() if o != gid])
                if best or used >= budget:
                    break
        except CoupangError as err:
            report["stoppedBy"] = str(err)
            print(f"검색을 멈춥니다({gid}): {err}")
            break
        report["searched"][gid] = {"keyword": keyword, "picked": best.get("productName") if best else None, "candidates": candidates}
        entry = links.get(gid) or {"keyword": keywords[gid], "subId": sub_id}
        entry = {k: v for k, v in entry.items() if k in ("url", "keyword", "subId")}
        if best and best.get("productUrl"):
            entry.update(
                product={
                    "url": best["productUrl"],
                    "name": best.get("productName", ""),
                    "image": best.get("productImage", ""),
                    "rocket": bool(best.get("isRocket")),
                }
            )
        if not entry.get("url"):
            entry["url"] = search_url(keywords[gid])
        entry["searchedAt"] = today.isoformat()
        entry["matchVersion"] = MATCH_VERSION
        links[gid] = entry

    # 3) 맞는 상품이 없는 게임에 붙일 공통 링크(쿠팡 "닌텐도 스위치 타이틀" 검색).
    fallback_keyword = site.get("fallbackKeyword", "닌텐도 스위치 타이틀")
    fallback = previous_feed.get("fallback") or {}
    if fallback.get("keyword") != fallback_keyword or fallback.get("subId", "") != sub_id or not fallback.get("url"):
        url = search_url(fallback_keyword)
        made = client.deeplinks([url], sub_id=sub_id)
        fallback = {"url": made.get(url, ""), "keyword": fallback_keyword, "subId": sub_id}
    fallback["label"] = site.get("fallbackLabel", "쿠팡에서 스위치 타이틀 보러가기")

    matched = sum(1 for e in links.values() if e.get("product"))
    print(f"링크 {len(links)}개, 그중 상품 사진까지 있는 게임 {matched}개, 이번에 검색 {len(report['searched'])}개")

    feed = {
        "enabled": bool(config.get("enabled")) and bool(site.get("enabled")),
        "disclosure": DISCLOSURE,
        "fallback": fallback,
        "updatedAt": today.isoformat(),
        "links": dict(sorted(links.items())),
    }
    report_path.parent.mkdir(parents=True, exist_ok=True)
    report_path.write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    old = load_json(out_path, None)
    if old is not None and {**old, "updatedAt": ""} == {**feed, "updatedAt": ""}:
        print("피드는 바뀐 내용이 없습니다.")
        return 0
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(json.dumps(feed, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"{out_path.relative_to(ROOT)}에 썼습니다.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

"""닌텐도 게임 추천의 게임마다 쿠팡 검색 결과로 가는 파트너스 링크를 만든다.

- 게임 목록은 라이브 사이트의 games.json에서 읽는다.
- 이미 링크가 있는 게임은 다시 부르지 않는다(검색어나 subId가 바뀐 게임만 새로 만든다).
- 결과: public/affiliate/kidgame.json  →  https://mymallow.cloud/affiliate/kidgame.json

  python affiliate/build_kidgame.py            # 실제 생성(키 필요)
  python affiliate/build_kidgame.py --dry-run  # API를 부르지 않고 바뀔 게임만 보여 준다
"""

from __future__ import annotations

import argparse
import json
import sys
import time
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(Path(__file__).resolve().parent))
from coupang import CoupangClient, search_url  # noqa: E402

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


def keyword_for(game: dict, prefix: str) -> str:
    title = (game.get("title") or game.get("store_title") or "").strip()
    return f"{prefix} {title}".strip()


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--dry-run", action="store_true")
    args = parser.parse_args()

    config = load_json(ROOT / "affiliate" / "config.json", {})
    site = config["sites"]["kidgame"]
    out_path = ROOT / site["output"]
    sub_id = site.get("subId", "")
    previous = load_json(out_path, {}).get("links", {})

    games = fetch_games(site["gamesUrl"])
    wanted: dict[str, str] = {}
    for game in games:
        gid = game.get("id")
        if gid:
            wanted[gid] = keyword_for(game, site.get("keywordPrefix", ""))

    def is_fresh(gid: str) -> bool:
        old = previous.get(gid)
        return bool(old) and old.get("keyword") == wanted[gid] and old.get("subId", "") == sub_id

    todo = [gid for gid in wanted if not is_fresh(gid)]
    print(f"게임 {len(wanted)}개 중 새로 만들 링크 {len(todo)}개")
    if args.dry_run:
        for gid in todo[:20]:
            print(f"  {gid}: {search_url(wanted[gid])}")
        return 0

    links = {gid: previous[gid] for gid in wanted if is_fresh(gid)}
    if todo:
        client = CoupangClient.from_env()
        urls = {gid: search_url(wanted[gid]) for gid in todo}
        made = client.deeplinks(list(urls.values()), sub_id=sub_id)
        for gid, url in urls.items():
            if url in made:
                links[gid] = {"url": made[url], "keyword": wanted[gid], "subId": sub_id}
        missing = [gid for gid in todo if gid not in links]
        if missing:
            print(f"링크를 못 만든 게임 {len(missing)}개: {', '.join(missing[:10])}")

    feed = {
        "enabled": bool(config.get("enabled")) and bool(site.get("enabled")),
        "disclosure": DISCLOSURE,
        "label": "쿠팡에서 가격 보기",
        "updatedAt": time.strftime("%Y-%m-%d"),
        "links": dict(sorted(links.items())),
    }
    old = load_json(out_path, None)
    if old is not None and {**old, "updatedAt": ""} == {**feed, "updatedAt": ""}:
        print("바뀐 내용이 없습니다.")
        return 0
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(json.dumps(feed, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"{out_path.relative_to(ROOT)}에 링크 {len(links)}개를 썼습니다.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

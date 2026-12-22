"""네이버 블로그 글에 넣을 쿠팡 파트너스 링크를 채널 아이디(subId)를 붙여 만든다.

affiliate/blog_links.json의 links에 {post, item, product}를 적어 두면 "new"에 새 단축 링크를 채운다.
이미 같은 subId로 만든 링크는 다시 만들지 않는다. subId는 쿠팡 파트너스에 등록된 채널 아이디여야 한다.
"""

from __future__ import annotations

import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from coupang import CoupangClient  # noqa: E402

PATH = Path(__file__).resolve().parent / "blog_links.json"


def pending(data: dict) -> list[dict]:
    return [e for e in data["links"] if not e.get("new") or e.get("newSubId") != data["subId"]]


def main() -> int:
    data = json.loads(PATH.read_text(encoding="utf-8"))
    todo = pending(data)
    if not todo:
        print("새로 만들 블로그 링크가 없습니다.")
        return 0
    made = CoupangClient.from_env().deeplinks([e["product"] for e in todo], sub_id=data["subId"])
    for entry in todo:
        if entry["product"] in made:
            entry["new"] = made[entry["product"]]
            entry["newSubId"] = data["subId"]
        else:
            print(f"링크를 못 만들었습니다: {entry['item']}")
    PATH.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"블로그 링크 {len(todo) - len(pending(data))}개를 만들었습니다.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

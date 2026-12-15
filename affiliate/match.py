"""검색 결과에서 그 게임 소프트웨어 상품만 고른다. 케이스·필름·굿즈·중고는 뺀다."""

from __future__ import annotations

import re

# 게임이 아닌 상품에 흔한 말
EXCLUDE = (
    "케이스", "파우치", "필름", "보호", "거치대", "스탠드", "스티커", "스킨", "피규어", "인형", "키링",
    "굿즈", "중고", "리퍼", "공략", "가이드북", "책", "아미보", "amiibo", "충전", "그립", "조이콘",
    "컨트롤러", "프로콘", "카드케이스", "가방", "쿠션", "티셔츠", "포스터", "퍼즐", "레고", "본체",
)
# 상품 이름에 이게 하나는 있어야 닌텐도 게임으로 본다
PLATFORM = ("스위치", "switch", "nintendo", "닌텐도")
# 게임 이름에서 뺄 흔한 말
STOP = {"닌텐도", "스위치", "nintendo", "switch", "the", "of", "and", "에디션", "edition", "버전"}


def normalize(text: str) -> str:
    return re.sub(r"[^0-9a-z가-힣]", "", text.lower())


def tokens(title: str) -> list[str]:
    parts = re.split(r"[\s:·,!?()\-–—&+/'\"\.]+", title.lower())
    return [p for p in (normalize(x) for x in parts) if p and p not in STOP and (len(p) >= 2 or p.isdigit())]


def score(product_name: str, titles: list[str]) -> float:
    """0~1. 게임 이름 낱말이 상품 이름에 들어 있는 비율(가장 잘 맞는 이름 기준)."""
    name = normalize(product_name)
    best = 0.0
    for title in titles:
        words = tokens(title)
        if not words:
            continue
        hit = sum(1 for w in words if w in name)
        best = max(best, hit / len(words))
    return best


def rejected_reason(product_name: str) -> str | None:
    low = product_name.lower()
    for word in EXCLUDE:
        if word in low:
            return f"제외어:{word}"
    if not any(p in low for p in PLATFORM):
        return "스위치 상품 아님"
    return None


def pick(products: list[dict], titles: list[str], threshold: float = 0.75) -> tuple[dict | None, list[dict]]:
    """가장 잘 맞는 상품 하나와, 검토용 후보 목록을 돌려준다. 같은 점수면 로켓배송, 그다음 검색 순위."""
    candidates = []
    for rank, item in enumerate(products):
        name = str(item.get("productName") or "")
        reason = rejected_reason(name)
        s = score(name, titles)
        if reason is None and s < threshold:
            reason = f"이름 불일치({s:.2f})"
        candidates.append({"name": name, "score": round(s, 2), "rocket": bool(item.get("isRocket")), "rank": rank, "rejected": reason})
    ok = [(c, products[c["rank"]]) for c in candidates if not c["rejected"]]
    if not ok:
        return None, candidates
    ok.sort(key=lambda pair: (-pair[0]["score"], not pair[0]["rocket"], pair[0]["rank"]))
    return ok[0][1], candidates

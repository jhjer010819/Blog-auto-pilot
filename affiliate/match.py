"""검색 결과에서 그 게임 소프트웨어 상품만 고른다. 케이스·필름·굿즈·중고는 뺀다."""

from __future__ import annotations

import re

# 고르는 규칙을 바꾸면 올린다. 다음 실행부터 모든 게임을 새 규칙으로 다시 검색한다.
MATCH_VERSION = 2

# 게임이 아닌 상품에 흔한 말
EXCLUDE = (
    "케이스", "파우치", "필름", "보호", "거치대", "스탠드", "스티커", "스킨", "피규어", "인형", "키링",
    "굿즈", "중고", "리퍼", "공략", "가이드북", "책", "아미보", "amiibo", "충전", "그립", "조이콘",
    "컨트롤러", "프로콘", "카드케이스", "가방", "쿠션", "티셔츠", "포스터", "퍼즐", "레고", "본체",
)
# 상품 이름에 이게 하나는 있어야 닌텐도 게임으로 본다
PLATFORM = ("스위치", "switch", "nintendo", "닌텐도")
# 영어로 적힌 낱말을 상품 이름의 한글 표기로도 찾는다
ALIASES = {"disney": "디즈니", "pokemon": "포켓몬", "lego": "레고", "sonic": "소닉", "minecraft": "마인크래프트"}
# 스위치2 전용판. 같은 게임의 스위치1판이 있으면 그쪽을 먼저 고른다.
SWITCH2 = ("스위치2", "스위치 2", "switch2", "switch 2", "ns2")
# 게임 이름에서 뺄 흔한 말
STOP = {"닌텐도", "스위치", "nintendo", "switch", "the", "of", "and", "에디션", "edition", "버전"}


def normalize(text: str) -> str:
    return re.sub(r"[^0-9a-z가-힣]", "", text.lower())


def tokens(title: str) -> list[str]:
    parts = re.split(r"[\s:·,!?()\-–—&+/'\"\.]+", title.lower())
    return [p for p in (normalize(x) for x in parts) if p and p not in STOP and (len(p) >= 2 or p.isdigit())]


def _word_hit(word: str, prev: str | None, name: str) -> bool:
    # 숫자(카트 2, 복싱 3)는 앞 낱말에 바로 붙어 있어야 한다. "2 in 1" 같은 엉뚱한 숫자를 막는다.
    if word.isdigit():
        return prev is not None and (prev + word) in name or (prev is None and word in name)
    return word in name or (word in ALIASES and ALIASES[word] in name)


def score(product_name: str, titles: list[str]) -> float:
    """0~1. 게임 이름 낱말이 상품 이름에 들어 있는 비율(가장 잘 맞는 이름 기준)."""
    name = normalize(product_name)
    best = 0.0
    for title in titles:
        words = tokens(title)
        if not words:
            continue
        hit = sum(1 for i, w in enumerate(words) if _word_hit(w, words[i - 1] if i else None, name))
        best = max(best, hit / len(words))
    return best


def is_switch2(product_name: str) -> bool:
    low = product_name.lower()
    return any(k in low for k in SWITCH2)


def rejected_reason(product_name: str) -> str | None:
    low = product_name.lower()
    for word in EXCLUDE:
        if word in low:
            return f"제외어:{word}"
    if not any(p in low for p in PLATFORM):
        return "스위치 상품 아님"
    return None


def pick(products: list[dict], titles: list[str], threshold: float = 0.75) -> tuple[dict | None, list[dict]]:
    """가장 잘 맞는 상품 하나와, 검토용 후보 목록을 돌려준다. 같은 점수면 스위치1판, 그다음 로켓배송, 그다음 검색 순위."""
    candidates = []
    for rank, item in enumerate(products):
        name = str(item.get("productName") or "")
        reason = rejected_reason(name)
        s = score(name, titles)
        if reason is None and s < threshold:
            reason = f"이름 불일치({s:.2f})"
        candidates.append({"name": name, "score": round(s, 2), "rocket": bool(item.get("isRocket")), "switch2": is_switch2(name), "rank": rank, "rejected": reason})
    ok = [(c, products[c["rank"]]) for c in candidates if not c["rejected"]]
    if not ok:
        return None, candidates
    ok.sort(key=lambda pair: (-pair[0]["score"], pair[0]["switch2"], not pair[0]["rocket"], pair[0]["rank"]))
    return ok[0][1], candidates

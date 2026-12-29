"""검색 결과에서 그 게임 소프트웨어 상품만 고른다. 케이스·필름·굿즈·중고는 뺀다."""

from __future__ import annotations

import re
import unicodedata

# 고르는 규칙을 바꾸면 올린다. 다음 실행부터 모든 게임을 새 규칙으로 다시 검색한다.
MATCH_VERSION = 3

# 게임이 아닌 상품에 흔한 말
EXCLUDE = (
    "케이스", "파우치", "필름", "보호", "거치대", "스탠드", "스티커", "스킨", "피규어", "인형", "키링",
    "굿즈", "중고", "리퍼", "공략", "가이드북", "책", "아미보", "amiibo", "충전", "그립", "조이콘",
    "컨트롤러", "프로콘", "가방", "쿠션", "티셔츠", "포스터", "퍼즐", "본체", "악세사리", "액세서리",
    "엑세서리", "라켓", "핸들", "카드박스", "익스팬션", "확장팩", "dlc", "올인원", "키트",
)
# 상품 이름에 이게 하나는 있어야 닌텐도 게임으로 본다
PLATFORM = ("스위치", "switch", "nintendo", "닌텐도")
# 영어로 적힌 낱말을 상품 이름의 한글 표기로도 찾는다
ALIASES = {
    "disney": "디즈니", "pokemon": "포켓몬", "pokopia": "포코피아", "lego": "레고", "sonic": "소닉", "minecraft": "마인크래프트",
    "legends": "레전드", "uno": "우노", "super": "슈퍼", "bomberman": "봄버맨", "friends": "프렌즈",
}
# 스위치2 전용판, 해외판. 같은 게임의 국내 스위치1판이 있으면 그쪽을 먼저 고른다.
SWITCH2 = ("스위치2", "스위치 2", "switch2", "switch 2", "ns2")
ABROAD = ("일본", "해외판", "직구", "북미", "유럽판", "외국어판", "japan")
# 게임 이름에서 뺄 흔한 말
STOP = {"닌텐도", "스위치", "nintendo", "switch", "the", "of", "and", "에디션", "edition", "버전"}


def normalize(text: str) -> str:
    text = unicodedata.normalize("NFKD", text.lower())
    text = "".join(ch for ch in text if not unicodedata.combining(ch))
    return re.sub(r"[^0-9a-z가-힣]", "", unicodedata.normalize("NFC", text))


def _parts(title: str) -> list[str]:
    raw = re.split(r"[\s:·,!?()\-–—&+/'\"\.®™]+", title)
    return [p for p in (normalize(x) for x in raw) if p and p not in STOP]


def tokens(title: str) -> list[str]:
    """맞춰 볼 낱말. 한 글자 영문(R 등)은 빼고 숫자는 남긴다."""
    return [p for p in _parts(title) if len(p) >= 2 or p.isdigit()]


def _word_hit(word: str, name: str) -> bool:
    return word in name or (word in ALIASES and ALIASES[word] in name)


def _digit_hit(parts: list[str], i: int, name: str) -> bool:
    # 숫자(카트 2, 봄버맨 R 2)는 앞 낱말에 바로 붙어 있어야 한다. "2 in 1" 같은 엉뚱한 숫자를 막는다.
    if i == 0:
        return parts[0] in name
    prev = parts[i - 1]
    candidates = {prev + parts[i]}
    if prev in ALIASES:
        candidates.add(ALIASES[prev] + parts[i])
    if len(prev) == 1 and i >= 2:  # "R 2" → "봄버맨r2"
        candidates.add(parts[i - 2] + prev + parts[i])
    return any(c in name for c in candidates)


def score(product_name: str, titles: list[str]) -> float:
    """0~1. 게임 이름 낱말이 상품 이름에 들어 있는 비율(가장 잘 맞는 이름 기준)."""
    name = normalize(product_name)
    best = 0.0
    for title in titles:
        parts = _parts(title)
        need = [i for i, p in enumerate(parts) if len(p) >= 2 or p.isdigit()]
        if len(need) < 2 and len(parts) < len(re.split(r"\s+", title.strip())):
            # "닌텐도 스위치 스포츠"처럼 흔한 말을 빼면 한 낱말만 남는 이름은 통째로 붙어 있어야 맞다.
            best = max(best, 1.0 if normalize(title) in name else 0.0)
            continue
        if not need:
            continue
        hit = sum(1 for i in need if (_digit_hit(parts, i, name) if parts[i].isdigit() else _word_hit(parts[i], name)))
        best = max(best, hit / len(need))
    return best


def sequel_of(product_name: str, titles: list[str]) -> bool:
    """제목 뒤에 없는 숫자가 붙은 다른 편(무빙 아웃 → 무빙아웃2)인지."""
    name = normalize(product_name)
    for title in titles:
        joined = normalize(title)
        if not joined or joined[-1].isdigit():
            continue
        for m in re.finditer(re.escape(joined), name):
            nxt = name[m.end() : m.end() + 1]
            if nxt.isdigit():
                return True
    return False


def has_any(product_name: str, words) -> bool:
    low = product_name.lower()
    return any(k in low for k in words)


def rejected_reason(product_name: str) -> str | None:
    low = product_name.lower()
    for word in EXCLUDE:
        if word in low:
            return f"제외어:{word}"
    if not any(p in low for p in PLATFORM):
        return "스위치 상품 아님"
    return None


def pick(products: list[dict], titles: list[str], other_titles: list[list[str]] = (), threshold: float = 0.75):
    """가장 잘 맞는 상품 하나와 검토용 후보 목록.

    다른 게임 이름이 이 게임 이름을 품고 있고 그 게임과 완전히 맞으면(슈퍼 마리오 파티 → 잼버리) 뺀다.
    같은 점수면 국내판, 스위치1판, 로켓배송, 검색 순위 순서로 고른다.
    """
    mine = set(tokens(" ".join(titles)))
    bigger = [t for t in other_titles if set(tokens(" ".join(t))) > mine]
    candidates = []
    for rank, item in enumerate(products):
        name = str(item.get("productName") or "")
        reason = rejected_reason(name)
        s = score(name, titles)
        if reason is None and s < threshold:
            reason = f"이름 불일치({s:.2f})"
        if reason is None and sequel_of(name, titles):
            reason = "다른 편"
        if reason is None:
            for other in bigger:
                if score(name, other) >= 1.0:
                    reason = f"다른 게임:{other[0]}"
                    break
        candidates.append(
            {
                "name": name,
                "score": round(s, 2),
                "rocket": bool(item.get("isRocket")),
                "switch2": has_any(name, SWITCH2),
                "abroad": has_any(name, ABROAD),
                "rank": rank,
                "rejected": reason,
            }
        )
    ok = [(c, products[c["rank"]]) for c in candidates if not c["rejected"]]
    if not ok:
        return None, candidates
    ok.sort(key=lambda pair: (-pair[0]["score"], pair[0]["abroad"], pair[0]["switch2"], not pair[0]["rocket"], pair[0]["rank"]))
    return ok[0][1], candidates

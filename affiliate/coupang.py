"""쿠팡 파트너스 Open API 클라이언트. 표준 라이브러리만 쓴다.

키는 환경 변수 COUPANG_ACCESS_KEY, COUPANG_SECRET_KEY로만 받는다(GitHub Actions secrets).
"""

from __future__ import annotations

import hashlib
import hmac
import json
import os
import time
import urllib.error
import urllib.parse
import urllib.request

DOMAIN = "https://api-gateway.coupang.com"
BASE_PATH = "/v2/providers/affiliate_open_api/apis/openapi/v1"
# 한 번에 변환할 쿠팡 주소 수. 넉넉하게 작게 잡는다.
DEEPLINK_BATCH = 10


def signed_date(now: float | None = None) -> str:
    return time.strftime("%y%m%dT%H%M%SZ", time.gmtime(now))


def authorization(method: str, path: str, query: str, access_key: str, secret_key: str, now: float | None = None) -> str:
    """쿠팡 HMAC 서명 헤더. 메시지는 signed-date + method + path + query(물음표 없이)."""
    date = signed_date(now)
    message = f"{date}{method}{path}{query}"
    signature = hmac.new(secret_key.encode(), message.encode(), hashlib.sha256).hexdigest()
    return f"CEA algorithm=HmacSHA256, access-key={access_key}, signed-date={date}, signature={signature}"


class CoupangError(RuntimeError):
    def __init__(self, code, message: str):
        super().__init__(f"쿠팡 API 오류 {code}: {message}")
        self.code = code
        self.message = message

    @property
    def rate_limited(self) -> bool:
        text = f"{self.code} {self.message}".lower()
        return str(self.code) == "429" or "limit" in text or "too many" in text


class CoupangClient:
    def __init__(self, access_key: str, secret_key: str, pause: float = 1.0):
        self.access_key = access_key
        self.secret_key = secret_key
        self.pause = pause

    @classmethod
    def from_env(cls) -> "CoupangClient":
        access = os.environ.get("COUPANG_ACCESS_KEY", "").strip()
        secret = os.environ.get("COUPANG_SECRET_KEY", "").strip()
        if not access or not secret:
            raise SystemExit("COUPANG_ACCESS_KEY와 COUPANG_SECRET_KEY 환경 변수가 필요합니다.")
        return cls(access, secret)

    def _request(self, method: str, path: str, query: str = "", body: dict | None = None) -> dict:
        url = f"{DOMAIN}{path}" + (f"?{query}" if query else "")
        data = json.dumps(body).encode() if body is not None else None
        req = urllib.request.Request(url, data=data, method=method)
        req.add_header("Authorization", authorization(method, path, query, self.access_key, self.secret_key))
        req.add_header("Content-Type", "application/json;charset=UTF-8")
        try:
            with urllib.request.urlopen(req, timeout=30) as res:
                payload = json.loads(res.read().decode())
        except urllib.error.HTTPError as err:
            detail = err.read().decode(errors="replace")[:300]
            raise CoupangError(err.code, detail) from None
        time.sleep(self.pause)
        if str(payload.get("rCode")) != "0":
            raise CoupangError(payload.get("rCode"), str(payload.get("rMessage")))
        return payload

    def search(self, keyword: str, limit: int = 10, sub_id: str = "") -> list[dict]:
        """상품 검색. 상품 이름, 사진, 로켓배송 여부, 파트너스 링크가 붙은 상품 주소를 준다."""
        params = {"keyword": keyword, "limit": str(limit)}
        if sub_id:
            params["subId"] = sub_id
        query = urllib.parse.urlencode(params)
        payload = self._request("GET", f"{BASE_PATH}/products/search", query=query)
        data = payload.get("data") or {}
        return list(data.get("productData") or []) if isinstance(data, dict) else []

    def deeplinks(self, urls: list[str], sub_id: str = "") -> dict[str, str]:
        """쿠팡 주소를 파트너스 추적 링크로 바꾼다. {원래 주소: 짧은 링크}."""
        result: dict[str, str] = {}
        for start in range(0, len(urls), DEEPLINK_BATCH):
            chunk = urls[start : start + DEEPLINK_BATCH]
            body: dict = {"coupangUrls": chunk}
            if sub_id:
                body["subId"] = sub_id
            payload = self._request("POST", f"{BASE_PATH}/deeplink", body=body)
            for item in payload.get("data") or []:
                original = item.get("originalUrl")
                link = item.get("shortenUrl") or item.get("landingUrl")
                if original and link:
                    result[original] = link
        return result


def search_url(keyword: str) -> str:
    return "https://www.coupang.com/np/search?" + urllib.parse.urlencode({"q": keyword})

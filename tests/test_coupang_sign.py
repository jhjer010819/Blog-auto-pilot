import hashlib
import hmac
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "affiliate"))
from coupang import authorization, search_url, signed_date  # noqa: E402


class CoupangSignTest(unittest.TestCase):
    def test_signed_date_format(self):
        self.assertEqual(signed_date(0), "700101T000000Z")

    def test_authorization_header(self):
        path = "/v2/providers/affiliate_open_api/apis/openapi/v1/deeplink"
        header = authorization("POST", path, "", "AK", "SK", now=0)
        expected = hmac.new(b"SK", f"700101T000000ZPOST{path}".encode(), hashlib.sha256).hexdigest()
        self.assertEqual(
            header,
            f"CEA algorithm=HmacSHA256, access-key=AK, signed-date=700101T000000Z, signature={expected}",
        )

    def test_search_url_encodes_keyword(self):
        self.assertEqual(search_url("닌텐도 스위치 A+B"), "https://www.coupang.com/np/search?q=%EB%8B%8C%ED%85%90%EB%8F%84+%EC%8A%A4%EC%9C%84%EC%B9%98+A%2BB")


if __name__ == "__main__":
    unittest.main()

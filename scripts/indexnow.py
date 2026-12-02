#!/usr/bin/env python3
"""Tell IndexNow search engines (Bing, Yandex, Seznam, Naver, Yep) that the public pages changed.

Reads the URLs from dist/sitemap.xml and the key from the one landing/site/<key>.txt file, which is
served at https://telosgard.com/<key>.txt to prove the site is ours. One POST reaches every
IndexNow engine. Google doesn't use IndexNow; it reads the sitemap through Search Console.

Run after a deploy: python3 scripts/indexnow.py
"""
import json
import pathlib
import re
import sys
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
HOST = "telosgard.com"


def main():
    keys = [p for p in (ROOT / "landing/site").glob("*.txt")
            if re.fullmatch(r"[0-9a-f]{32}", p.stem) and p.read_text().strip() == p.stem]
    if len(keys) != 1:
        sys.exit("Expected exactly one IndexNow key file in landing/site/.")
    key = keys[0].stem
    urls = re.findall(r"<loc>([^<]+)</loc>", (ROOT / "dist/sitemap.xml").read_text(encoding="utf-8"))
    body = json.dumps({"host": HOST, "key": key, "keyLocation": f"https://{HOST}/{key}.txt",
                       "urlList": urls}).encode()
    req = urllib.request.Request("https://api.indexnow.org/indexnow", data=body, method="POST",
                                 headers={"Content-Type": "application/json; charset=utf-8"})
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            print(f"IndexNow: {r.status} for {len(urls)} URLs.")
    except urllib.error.HTTPError as e:
        sys.exit(f"IndexNow refused the submission: {e.code} {e.read()[:200]!r}")


if __name__ == "__main__":
    main()

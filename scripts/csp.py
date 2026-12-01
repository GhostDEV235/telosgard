#!/usr/bin/env python3
"""Writes dist/_headers: a Content Security Policy for the whole site (ADR 0009), plus a few safe headers.

Inline <script> blocks (the theme hint, the boot-screen remover, Trunk's start-up module, whose
content changes with every build) are allowed by their SHA-256 hash, so no other inline script can
run and no script from another site can load. Usage: python3 -I scripts/csp.py dist
"""
import base64
import hashlib
import pathlib
import re
import sys

dist = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "dist")
hashes = set()
for page in sorted(dist.rglob("*.html")):
    for attrs, body in re.findall(r"<script(\s[^>]*)?>(.*?)</script>", page.read_text(encoding="utf-8"), re.S):
        if attrs and re.search(r"\ssrc=", attrs):
            continue
        digest = base64.b64encode(hashlib.sha256(body.encode("utf-8")).digest()).decode()
        hashes.add(f"'sha256-{digest}'")

policy = "; ".join([
    "default-src 'self'",
    # 'wasm-unsafe-eval' lets the Leptos WebAssembly bundles compile; it doesn't allow JavaScript eval.
    "script-src 'self' 'wasm-unsafe-eval' " + " ".join(sorted(hashes)),
    # Leptos sets style attributes and the boot screen has a <style> block; styles can't run code.
    "style-src 'self' 'unsafe-inline'",
    "font-src 'self'",
    "img-src 'self' data: blob:",
    "connect-src 'self'",
    "frame-src 'none'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
])

(dist / "_headers").write_text(
    "/*\n"
    f"  Content-Security-Policy: {policy}\n"
    "  X-Content-Type-Options: nosniff\n"
    "  Referrer-Policy: strict-origin-when-cross-origin\n"
    "  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=()\n"
    "\n"
    "/app/*\n"
    "  X-Robots-Tag: noindex\n"
    "\n"
    "/admin/*\n"
    "  X-Robots-Tag: noindex, nofollow\n"
    "\n"
    "/fonts/*\n"
    "  Cache-Control: public, max-age=31536000, immutable\n",
    encoding="utf-8",
)
print(f"Wrote {dist / '_headers'} ({len(hashes)} inline script hashes).")

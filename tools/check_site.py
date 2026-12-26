"""Checks the site before it goes live: every internal link points at a page or file that exists, every #anchor at
an id on that page, and every style block's braces balance. Standard library only.

    python3 tools/check_site.py        # prints each problem; exits 1 if there is any
"""
import html
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
SITE = re.compile(r"^https?://(www\.)?topcola\.co(?=/|$)")


def pages():
    return sorted(p for p in ROOT.rglob("*.html") if ".git" not in p.parts)


def target(page, path):
    """The file an address on `page` opens, or None for the page itself."""
    if path == "":
        return page
    base = ROOT if path.startswith("/") else page.parent
    t = (base / path.lstrip("/")).resolve()
    return t / "index.html" if path.endswith("/") or t.is_dir() else t


def main():
    ids = {p: set(re.findall(r'\bid="([^"]+)"', p.read_text())) for p in pages()}
    problems = []
    for page in pages():
        text = page.read_text()
        name = page.relative_to(ROOT)
        markup = re.sub(r"<script.*?</script>", "", text, flags=re.S)
        for href in re.findall(r'\b(?:href|src)="([^"]+)"', markup):
            href = html.unescape(href)
            if SITE.match(href):
                href = SITE.sub("", href) or "/"
            elif re.match(r"^[a-z][a-z0-9+.-]*:|^//", href):
                continue
            path, _, anchor = href.partition("#")
            t = target(page, path.split("?")[0])
            if not t.exists():
                problems.append(f"{name}: {href} points at a file that does not exist")
            elif anchor and t.suffix == ".html" and anchor not in ids.get(t, set()):
                problems.append(f"{name}: {href} points at #{anchor}, which is not on that page")
        for css in re.findall(r"<style[^>]*>(.*?)</style>", text, re.S):
            if css.count("{") != css.count("}"):
                problems.append(f"{name}: a style block has {css.count('{')} '{{' and {css.count('}')} '}}'")
    for css in ROOT.glob("assets/*.css"):
        s = css.read_text()
        if s.count("{") != s.count("}"):
            problems.append(f"{css.relative_to(ROOT)}: braces do not balance")
    print("\n".join(problems) or f"OK: {len(ids)} pages, every internal link and anchor found.")
    return 1 if problems else 0


if __name__ == "__main__":
    sys.exit(main())

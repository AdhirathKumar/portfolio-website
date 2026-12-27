"""Checks the built site (dist/) the way a search engine sees it. Run `npm run build` first."""
import html
import json
import re
from pathlib import Path

import pytest

DIST = Path(__file__).parent.parent / "dist"
SITE = "https://akdasgupta.in"
PATHS = re.findall(rf"<loc>{SITE}(.*?)</loc>", (DIST / "sitemap.xml").read_text(encoding="utf-8"))


def page(path):
    return (DIST / path.strip("/") / "index.html").read_text(encoding="utf-8")


def titles(text):
    return [html.unescape(t) for t in re.findall(r"<title[^>]*>(.*?)</title>", text.split("</head>")[0])]


def descriptions(text):
    return [html.unescape(d) for d in re.findall(r'name="description" content="([^"]*)"', text)]


@pytest.mark.parametrize("path", PATHS)
def test_page(path):
    text = page(path)
    body = text.split("</head>")[1]

    assert len(titles(text)) == 1
    assert len(titles(text)[0].split(" — ")[0]) <= 60, "the title would be cut short in search results"
    assert [70 <= len(d) <= 170 for d in descriptions(text)] == [True]
    assert re.findall(r'rel="canonical" href="([^"]*)"', text) == [SITE + path]
    assert "noindex" not in text
    assert body.count("<h1") == 1
    assert 'aria-busy="true"' not in body, "the page was saved before its content was ready"
    for data in re.findall(r"<script[^>]*application/ld\+json[^>]*>(.*?)</script>", text, re.S):
        json.loads(data)
    for link in re.findall(r'<a [^>]*href="(/[^"#]*)"', body):
        assert link in PATHS or (DIST / link.strip("/")).is_file(), f"dead link to {link}"


def test_titles_and_descriptions_are_unique():
    for find in (titles, descriptions):
        found = [find(page(path))[0] for path in PATHS]
        assert len(set(found)) == len(found)


def test_missing_page_is_not_indexed():
    text = (DIST / "404.html").read_text(encoding="utf-8")
    assert "noindex" in text and 'rel="canonical"' not in text

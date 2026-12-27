"""Links between posts, and the order of the reading paths."""
import re

import pytest

from posts import SLUGS, read


@pytest.mark.parametrize("series", ["genai", "backend"])
def test_parts_are_numbered_without_gaps(series):
    parts = sorted(int(front["part"]) for front, _ in map(read, SLUGS) if front.get("series") == series)
    assert parts == list(range(1, len(parts) + 1))


@pytest.mark.parametrize("slug", SLUGS)
def test_links_to_other_posts(slug):
    front, body = read(slug)
    assert body.count("```") % 2 == 0, "a code block isn't closed"
    for text, target in re.findall(r"\[([^\]]+)\]\(/blog/([^)#]+)\)", body):
        assert target in SLUGS, f"dead link to {target}"
        if part := re.fullmatch(r"[Pp]art (\d+)", text):
            linked, _ = read(target)
            assert (linked["series"], linked["part"]) == (front["series"], part[1]), f"{text} links to {target}"

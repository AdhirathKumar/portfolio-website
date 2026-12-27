"""Reads the blog posts for the tests."""
import re
from pathlib import Path

BLOG = Path(__file__).parent.parent / "src" / "content" / "blog"
SLUGS = sorted(path.stem for path in BLOG.glob("*.md"))


def read(slug):
    """Returns (frontmatter, body)."""
    text = (BLOG / f"{slug}.md").read_text(encoding="utf-8")
    _, front, body = text.split("---\n", 2)
    return dict(line.split(": ", 1) for line in front.strip().splitlines()), body


def code(slug, language="python"):
    """The post's code blocks in one language, exactly as readers see them."""
    return re.findall(rf"```{language}\n(.*?)```", read(slug)[1], re.S)

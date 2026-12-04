#!/usr/bin/env python3
"""Render the committed public HTML shell or verify it with --check."""
from pathlib import Path
import argparse
import re

ROOT = Path(__file__).resolve().parents[1]
MARKER = "<!-- nci:public-{name}:{edge} -->"
PAGES = {
    "index.html": "home", "service.html": "services", "about.html": "about",
    "installation-partner-support.html": "partners", "feature.html": "feature",
    "pricing.html": "pricing", "blog.html": "blog", "testimonial.html": "reviews",
    "contact.html": "contact", "404.html": "", "failed.html": "", "success.html": "",
}

def pages():
    for name, active in PAGES.items():
        yield ROOT / name, active, False
    for file in sorted((ROOT / "tools").rglob("index.html")):
        if "command-center" not in file.parts:
            yield file, "tools", file.parent != ROOT / "tools"

def render_shell(content, active, tools_child):
    for name in ("header", "footer"):
        template = (ROOT / f"scripts/public-shell/{name}.html").read_text().strip()
        current = ' aria-current="location"' if tools_child else ' aria-current="page"'
        template = re.sub(r"{{([a-z]+)}}", lambda m: current if active == m[1] else "", template)
        start, end = (MARKER.format(name=name, edge=edge) for edge in ("start", "end"))
        if content.count(start) != 1 or content.count(end) != 1:
            raise ValueError(f"expected one {name} marker pair")
        content = re.sub(re.escape(start) + r"[\s\S]*?" + re.escape(end),
                         lambda _: f"{start}\n{template}\n{end}", content)
    return content

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true")
    check = parser.parse_args().check
    errors = []
    for file, active, child in pages():
        data = file.read_text()
        try:
            result = render_shell(data, active, child)
        except ValueError as error:
            errors.append(f"{file.relative_to(ROOT)}: {error}")
            continue
        if data != result:
            if check:
                errors.append(f"{file.relative_to(ROOT)}: public shell is out of sync")
            else:
                file.write_text(result)
    if errors:
        parser.exit(1, "\n".join(errors) + "\nRun python scripts/sync-public-shell.py to regenerate.\n")

if __name__ == "__main__":
    main()

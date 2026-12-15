"""Build data/problems.json from the markdown files in problems/.

Each problem is one file, problems/qNN.md:

    ---
    id: q02
    number: 2
    title: Register table lookup
    difficulty: Easy            # Easy | Medium | Hard
    topic: Bits & registers
    source: Reported            # Reported | Validation-style | LeetCode | Other
    status: solved              # solved | review | todo
    date: 2026-12-15
    time: O(n)
    space: O(n)
    tags: bit masking, hash set
    ---

    ## Question
    ...
    ## My Answer
    ```python
    ...
    ```
    ## Tips
    ## Complexity
    ## Follow-ups
    (any other "## Heading" becomes an extra section)

Run:  python build.py
"""

import json
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent
SRC = ROOT / "problems"
OUT = ROOT / "data" / "problems.json"

REQUIRED = ["id", "number", "title", "difficulty", "topic", "status"]
DIFFICULTIES = {"Easy", "Medium", "Hard"}
STATUSES = {"solved", "review", "todo"}


def parse(path):
    text = path.read_text(encoding="utf-8")
    m = re.match(r"^---\s*\n(.*?)\n---\s*\n(.*)$", text, re.S)
    if not m:
        raise ValueError(f"{path.name}: missing '---' front matter")
    meta = {}
    for line in m.group(1).splitlines():
        line = re.sub(r"\s+#\s.*$", "", line).rstrip()   # drop "  # comment"
        if not line.strip():
            continue
        key, _, value = line.partition(":")
        meta[key.strip()] = value.strip()

    for key in REQUIRED:
        if not meta.get(key):
            raise ValueError(f"{path.name}: missing '{key}'")
    if meta["difficulty"] not in DIFFICULTIES:
        raise ValueError(f"{path.name}: difficulty must be one of {sorted(DIFFICULTIES)}")
    if meta["status"] not in STATUSES:
        raise ValueError(f"{path.name}: status must be one of {sorted(STATUSES)}")
    meta["number"] = int(meta["number"])
    meta["tags"] = [t.strip() for t in meta.get("tags", "").split(",") if t.strip()]

    sections = []
    current = None
    in_fence = False
    for line in m.group(2).splitlines():
        if line.startswith("```"):
            in_fence = not in_fence
        if not in_fence and line.startswith("## "):
            current = {"title": line[3:].strip(), "body": []}
            sections.append(current)
        elif current is not None:
            current["body"].append(line)
    for s in sections:
        s["body"] = "\n".join(s["body"]).strip()
    meta["sections"] = sections
    return meta


def main():
    problems = [parse(p) for p in sorted(SRC.glob("*.md"))]
    ids = [p["id"] for p in problems]
    dupes = {i for i in ids if ids.count(i) > 1}
    if dupes:
        sys.exit(f"duplicate ids: {sorted(dupes)}")
    problems.sort(key=lambda p: p["number"])
    OUT.parent.mkdir(exist_ok=True)
    OUT.write_text(json.dumps(problems, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"wrote {OUT.relative_to(ROOT)}: {len(problems)} problems")


if __name__ == "__main__":
    main()

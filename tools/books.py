"""書庫工具（只用標準函式庫，在 Python 3.10 測試過）。

python tools/books.py new <slug> "<書名>"   新增一本書
python tools/books.py build                更新書目、library.json、llms.txt，並檢查連結與跨頁
python tools/books.py skill <slug>         匯出 skill 到 dist/skills/<slug>/
"""
import io
import json
import re
import shutil
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BOOKS = ROOT / "books"
SLUG = re.compile(r"^[a-z0-9]+(-[a-z0-9]+)*$")
LINK = re.compile(r"\]\(([^)\s]+)\)")
CHAPTER = """# 第 1 章　（章名）

> （一句話摘要，會出現在目錄與 llms.txt）

## 這章做出什麼

## 先懂這些

## 照著做

## 範本

## 檢查表

## 卡住時

## 參考資料
"""


def read(path):
    return path.read_text(encoding="utf-8")


def write(path, text):
    path.parent.mkdir(parents=True, exist_ok=True)
    with io.open(str(path), "w", encoding="utf-8", newline="\n") as f:
        f.write(text)


def heading(path):
    for line in read(path).splitlines():
        if line.startswith("# "):
            return line[2:].strip()
    sys.exit("缺少一級標題（# 章名）：{}".format(path.relative_to(ROOT)))


def summary(path):
    """章節摘要：檔案中第一段引言（> 開頭）的第一行。"""
    for line in read(path).splitlines():
        if line.startswith("> "):
            return line[2:].strip()
    return ""


def load(folder):
    book = json.loads(read(folder / "book.json"))
    book["slug"] = folder.name
    book["dir"] = folder
    book["chapters"] = [
        {"file": p.name, "path": p, "title": heading(p), "summary": summary(p)}
        for p in sorted(folder.glob("[0-9][0-9]-*.md"))
    ]
    return book


def fill(path, body):
    """只替換檔案裡 toc 標記之間的內容，其餘手寫文字不動。"""
    new, count = re.subn(
        r"(<!-- toc:start -->\n).*?(<!-- toc:end -->)",
        lambda m: m.group(1) + body + "\n" + m.group(2),
        read(path), flags=re.S)
    if count != 1:
        sys.exit("找不到唯一的 toc 標記：{}".format(path.relative_to(ROOT)))
    write(path, new)


def item(title, href, note):
    return "- [{}]({}){}".format(title, href, "：" + note if note else "")


def check_links():
    bad = []
    for md in [ROOT / "README.md", ROOT / "GUIDE.md"] + sorted(BOOKS.rglob("*.md")):
        text = re.sub(r"```.*?```|`[^`\n]*`", "", read(md), flags=re.S)
        for target in LINK.findall(text):
            if re.match(r"[a-z]+:|#", target):
                continue
            if not (md.parent / target.split("#")[0].split("?")[0]).exists():
                bad.append("{} -> {}".format(md.relative_to(ROOT), target))
    if bad:
        sys.exit("失效連結：\n" + "\n".join(bad))


def problems(folder):
    """書籍 README 的「你的狀況｜先看」表，供網頁的問題入口使用。"""
    return [{"q": q.strip(), "to": to} for q, to in
            re.findall(r"^\| ([^|]+) \| \[第 \d+ 章\]\((\d\d)-", read(folder / "README.md"), flags=re.M)]


def check_spreads(book):
    """跨頁引用的圖、範本與表格都要存在，否則網頁會缺內容。"""
    path = book["dir"] / "spreads.md"
    if not path.exists():
        return
    bad = []
    text = re.sub(r"<!--.*?-->", "", read(path), flags=re.S)
    parts = re.split(r"^# (\d\d)\n", text, flags=re.M)[1:]
    parts = dict(zip(parts[::2], parts[1::2]))
    sources = {c["file"][:2]: read(c["path"]) for c in book["chapters"]}
    for no in sorted(set(parts) ^ set(sources)):
        bad.append("第 {} 章只出現在書稿或跨頁其中一邊".format(no))
    for no in sorted(set(parts) & set(sources)):
        src = sources[no]
        code = len(re.findall(r"^ *```text\n", src, flags=re.M))
        tables = [len(t.strip().splitlines()) - 2
                  for t in re.findall(r"(?:^ *\|.*\|\n?)+", src, flags=re.M)]
        for page in re.split(r"^## ", parts[no], flags=re.M)[1:]:
            where = "第 {} 章「{}」：".format(no, page.splitlines()[0])
            if page.count("\n>>>\n") != 1:
                bad.append(where + "要有一行 >>> 分開左右頁")
            for ref in re.findall(r"\{\{(.*?)\}\}", page):
                m = re.match(r"(img|code|table|checks|stuck)(?::([\w-]+))?(?::(\d+)-(\d+))?$", ref)
                kind, arg = (m.group(1), m.group(2) or "") if m else ("", "")
                n = int(arg) if arg.isdigit() else 0
                ok = {"img": bool(arg) and re.search(
                          r"\]\(images/" + arg + r"\.\w+\)\n\n\*圖：.*\*", src),
                      "code": 1 <= n <= code,
                      "table": 1 <= n <= len(tables) and (
                          not (m and m.group(3)) or 1 <= int(m.group(3)) <= int(m.group(4)) <= tables[n - 1]),
                      "checks": "- [ ] " in src,
                      "stuck": bool(tables)}.get(kind)
                if not ok:
                    bad.append(where + "找不到 {{" + ref + "}}")
    if bad:
        sys.exit("跨頁有問題（{}/spreads.md）：\n".format(book["slug"]) + "\n".join(bad))


def library(books):
    """網頁用的索引。章名取「第 N 章　」之後的文字。"""
    return [{
        "slug": b["slug"], "title": b["title"], "short": b.get("short", b["title"]),
        "description": b["description"], "status": b["status"], "cover": b.get("cover", "steps"),
        "spreads": (b["dir"] / "spreads.md").exists(), "problems": problems(b["dir"]),
        "chapters": [{"id": c["file"][:2], "file": c["file"], "name": c["title"].split("　", 1)[-1],
                      "summary": c["summary"], "size": len(read(c["path"]))} for c in b["chapters"]],
    } for b in books]


def build():
    books = [load(p.parent) for p in sorted(BOOKS.glob("*/book.json"))]
    books.sort(key=lambda b: (b.get("order", 999), b["slug"]))
    llms = ["# 專業書庫", "",
            "> 以 Markdown 撰寫的專業主題工具書。以下連結都是可直接讀取的原始 Markdown，路徑相對於本檔。", ""]
    for b in books:
        base = "books/{}/".format(b["slug"])
        llms += ["## " + b["title"], "", b["description"], "",
                 item("書籍首頁", base + "README.md", "狀態 " + b["status"])]
        for c in b["chapters"]:
            llms.append(item(c["title"], base + c["file"], c["summary"]))
        llms.append("")
        fill(b["dir"] / "README.md",
             "\n".join(item(c["title"], c["file"], c["summary"]) for c in b["chapters"]))
    fill(ROOT / "README.md", "\n".join(
        "- [{}](books/{}/README.md)（{}）：{}".format(
            b["title"], b["slug"], b["status"], b["description"]) for b in books))
    write(ROOT / "library.json", json.dumps(library(books), ensure_ascii=False, indent=1) + "\n")
    write(ROOT / "llms.txt", "\n".join(llms).rstrip() + "\n")
    check_links()
    for b in books:
        check_spreads(b)
    print("完成：{} 本書、{} 章，連結正常".format(
        len(books), sum(len(b["chapters"]) for b in books)))


def new(slug, title):
    if not SLUG.match(slug):
        sys.exit("slug 只能用小寫英文、數字和連字號，例如 machine-learning")
    folder = BOOKS / slug
    if folder.exists():
        sys.exit("已存在：books/" + slug)
    write(folder / "book.json", json.dumps({
        "title": title,
        "short": title,
        "order": len(list(BOOKS.glob("*/book.json"))) + 1,
        "description": "（一句話說明這本書）",
        "status": "草稿",
        "cover": "steps",
        "skill_description": "（說明 agent 何時該用這本書，寫出會觸發的主題與關鍵詞）",
    }, ensure_ascii=False, indent=2) + "\n")
    write(folder / "README.md",
          "# {}\n\n（適合誰讀、讀完能做出什麼）\n\n## 目錄\n\n"
          "<!-- toc:start -->\n<!-- toc:end -->\n".format(title))
    write(folder / "01-start.md", CHAPTER)
    build()


def skill(slug):
    folder = BOOKS / slug
    if not (folder / "book.json").exists():
        sys.exit("找不到：books/" + slug)
    b = load(folder)
    out = ROOT / "dist" / "skills" / slug
    if out.exists():
        shutil.rmtree(str(out))
    # 整本書原樣複製到 references/，章節間的相對連結與圖片因此維持有效。
    shutil.copytree(str(folder), str(out / "references"),
                    ignore=shutil.ignore_patterns("book.json", "skill-notes.md", "spreads.md"))
    notes = folder / "skill-notes.md"
    lines = ["---", "name: " + slug,
             "description: " + json.dumps(b["skill_description"], ensure_ascii=False),
             "---", "", "# " + b["title"], "", b["description"], ""]
    if notes.exists():
        lines += [read(notes).strip(), ""]
    lines += ["## 參考章節", "", "先依摘要判斷需要哪一章，只讀相關章節。", ""]
    lines += [item(c["title"], "references/" + c["file"], c["summary"]) for c in b["chapters"]]
    write(out / "SKILL.md", "\n".join(lines) + "\n")
    print("已匯出：" + str(out))


def main(argv):
    if argv[:1] == ["build"] and len(argv) == 1:
        build()
    elif argv[:1] == ["new"] and len(argv) == 3:
        new(argv[1], argv[2])
    elif argv[:1] == ["skill"] and len(argv) == 2:
        skill(argv[1])
    else:
        sys.exit(__doc__)


if __name__ == "__main__":
    main(sys.argv[1:])

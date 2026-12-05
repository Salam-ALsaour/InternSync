"""Write the generated tables of the STS appendices from the documents they summarize, so that the STS cannot
drift from them:

- Appendix 11.2, the acceptance tests: each acceptance test of Section 6 of Increment_N/01_Requirements.md with
  its latest result from Section 3 of Increment_N/04_Test_Report.md. A test specified in two increments
  (AT-AI-03, AT-PWA-03) keeps its latest scenario and result.
- Appendix 11.4, the defect log: the rows of "Defects Found and Fixed" of each Increment_N/04_Test_Report.md,
  numbered D-01, D-02, … with the increment, how the defect was found, and the corrective action.
- Appendix 11.5, the change log: each change request of docs/Change_Requests.md with its date, the change, and
  the document versions its decision raised.

    python docs/Project_7_STS/build/appendix_tables.py           # from the repository root
    python docs/Project_7_STS/build/appendix_tables.py --check   # fails if a table is out of date"""
import os
import re
import sys
from pathlib import Path

DOCS = Path(__file__).resolve().parents[2]
STS = DOCS / "Project_7_STS" / "InternSync_STS.md"
INCREMENTS = [DOCS / "Increments" / f"Increment_{n}" for n in range(1, 6)]
LINK = re.compile(r"\]\(([^)#\s]+)(#[^)]*)?\)")


def split_row(line):
    return [c.strip() for c in re.split(r"(?<!\\)\|", line.strip())[1:-1]]


def section(text, heading_re):
    """Lines of the section whose `## ` heading matches `heading_re`, up to the next `## ` heading."""
    out, inside = [], False
    for line in text.splitlines():
        if line.startswith("## "):
            if inside:
                break
            inside = bool(re.match(heading_re, line))
            continue
        if inside:
            out.append(line)
    return out


def table_rows(lines):
    """Body rows of the first pipe table in `lines` (header and separator left out)."""
    rows, started = [], False
    for line in lines:
        if line.startswith("|"):
            started = True
            if not re.match(r"^\|(\s*:?-+:?\s*\|)+\s*$", line):
                rows.append(split_row(line))
        elif started:
            break
    return rows[1:]


def relink(cell, source_dir):
    """Rewrite relative links of a cell written in `source_dir` so that they work from the STS folder."""
    def fix(m):
        target, anchor = m.group(1), m.group(2) or ""
        if re.match(r"^[a-z]+:", target):
            return m.group(0)
        new = os.path.relpath((source_dir / target).resolve(), STS.parent).replace(os.sep, "/")
        return f"]({new}{anchor})"
    return LINK.sub(fix, cell)


def acceptance_table():
    spec, result = {}, {}
    for folder in INCREMENTS:
        for heading, store in (("## 6. Acceptance Tests", spec), ("## 3. Acceptance Tests", result)):
            name = "01_Requirements.md" if store is spec else "04_Test_Report.md"
            for r in table_rows(section((folder / name).read_text(encoding="utf-8"), re.escape(heading))):
                if r and re.fullmatch(r"\**AT-[A-Z0-9]+-\d+\**", r[0]):
                    key = r[0].strip("*")
                    store[key] = r[1:4] if store is spec else r[-1]
    missing = sorted(set(spec) - set(result))
    if missing:
        raise SystemExit(f"no result for {', '.join(missing)}")
    lines = [f"**Table 11.1 – The {len(spec)} acceptance tests and their latest results**", "",
             "| **Test** | **Requirement** | **Scenario and expected result** | **Level** | **Result** |",
             "|:---|:---|:---|:---|:---|"]
    lines += [f"| {k} | {req} | {scenario} | {level} | {result[k]} |" for k, (req, scenario, level) in spec.items()]
    return "\n".join(lines)


def defect_log():
    rows = []
    for n, folder in enumerate(INCREMENTS, 1):
        text = (folder / "04_Test_Report.md").read_text(encoding="utf-8")
        found = table_rows(section(text, r"^## \d+\. Defects Found and Fixed"))
        if not found:
            raise SystemExit(f"no defect table in Increment {n}")
        for defect, how, fix in found:
            defect = re.sub(r"^\d+\.\s+", "", defect)
            rows.append((n, relink(defect, folder), relink(how, folder), relink(fix, folder)))
    lines = [f"**Table 11.4 – Defect log: the {len(rows)} defects found in testing and their corrective actions**", "",
             "| **ID** | **Inc.** | **Defect or issue** | **Found by** | **Corrective action** |",
             "|:---|:--:|:---|:---|:---|"]
    lines += [f"| D-{i:02d} | {n} | {d} | {h} | {f} |" for i, (n, d, h, f) in enumerate(rows, 1)]
    return "\n".join(lines)


def change_log():
    text = (DOCS / "Change_Requests.md").read_text(encoding="utf-8")
    summary = {}
    for line in text.splitlines():
        cells = split_row(line) if line.startswith("| CR-") else []
        if cells:
            summary[cells[0]] = cells[1:3]
    decisions = {}
    current = None
    for line in text.splitlines():
        m = re.match(r"^## (CR-\d+) ", line)
        if m:
            current = m.group(1)
        m = re.match(r"^- \*\*Decision:\*\* approved[^.]*\.\s*(.+)$", line)
        if m and current:
            decisions[current] = m.group(1).rstrip(".")
    missing = sorted(set(summary) ^ set(decisions))
    if missing:
        raise SystemExit(f"summary and decisions differ for {', '.join(missing)}")
    lines = [f"**Table 11.6 – The {len(summary)} approved change requests and the document versions they raised**", "",
             "| **CR** | **Date** | **Change** | **New document versions** |",
             "|:---|:--:|:---|:---|"]
    lines += [f"| {cr} | {date} | {relink(change, DOCS)} | {relink(decisions[cr], DOCS)} |"
              for cr, (date, change) in summary.items()]
    return "\n".join(lines)


BLOCKS = {"acceptance-table": acceptance_table, "defect-log": defect_log, "change-log": change_log}


def main():
    text = STS.read_text(encoding="utf-8")
    new = text
    for name, build in BLOCKS.items():
        start, end = f"<!-- {name} -->", f"<!-- /{name} -->"
        if start not in new or end not in new:
            raise SystemExit(f"{start} … {end} not found in {STS.name}")
        head, rest = new.split(start, 1)
        tail = rest.split(end, 1)[1]
        new = f"{head}{start}\n\n{build()}\n\n{end}{tail}"
    if "--check" in sys.argv:
        if new != text:
            raise SystemExit("The generated STS tables are out of date: run docs/Project_7_STS/build/appendix_tables.py")
        print("The generated STS tables are up to date")
        return
    STS.write_text(new, encoding="utf-8")
    print(f"wrote {', '.join(BLOCKS)} into {STS.relative_to(DOCS.parent)}")


if __name__ == "__main__":
    main()

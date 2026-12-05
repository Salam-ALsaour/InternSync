# STS – Word and PDF Build

`../InternSync_STS_v1.1.docx` and `../InternSync_STS_v1.1.pdf` are generated from [`../InternSync_STS.md`](../InternSync_STS.md) on the official 2026 course STS template ([`../STS_Template_Students_2026.docx`](../STS_Template_Students_2026.docx)); the 2026 rubric is [`../STS_Evaluation_Rubric_2026.docx`](../STS_Evaluation_Rubric_2026.docx). Edit the Markdown, then rebuild; do not edit the Word file by hand. Version 1.0, made on the earlier template, is kept in [`../old`](../old/).

The STS is the submission of Project 7 (Implementation, Testing & Evolution Evidence); Section 1.4 of the STS shows where each item of the assignment is answered.

## 1. Refresh the generated tables

Three tables of the appendices are generated from the documents they summarize, between `<!-- name -->` and `<!-- /name -->` markers in the Markdown:

| **Table** | **Generated from** |
|:---|:---|
| 11.1, the acceptance tests and their latest results (Appendix 11.2) | Section 6 of each `Increments/Increment_N/01_Requirements.md` and Section 3 of each `04_Test_Report.md` |
| 11.4, the defect log with the corrective actions (Appendix 11.4) | The section "Defects Found and Fixed" of each `Increments/Increment_N/04_Test_Report.md` |
| 11.6, the change requests and the versions they raised (Appendix 11.5) | The summary table and the decision of each change request in [`../../Change_Requests.md`](../../Change_Requests.md) |

After a change to those documents, from the repository root:

```bash
python docs/Project_7_STS/build/appendix_tables.py
```

`--check` only reports whether the tables are up to date.

## 2. Build the Word and PDF files

`gen_sts_docx.py` (adapted from the [SDD build](../../Project_6_SDD/build/README.md)) fills the template:

- the cover page: the project title, the team in the template's table (name and student ID; the signature and date columns stay empty for the members to sign), then the advisor, course, version, date, and standard;
- a revision history before the template's own table of contents;
- the eleven numbered sections of the template, each filled from the matching `## n.` section of the Markdown, whose title must equal the template's heading; the template's guidance text and sample test case table are removed.

It understands the Markdown of the STS: headings `###` and `####`, paragraphs, `-` bullets, numbered items, pipe tables, images, and bold `Table x.y – …` captions. Block quotes (`>`) and the markers of the generated tables are kept out of the Word file.

**Needs:** Python with `python-docx` (the backend's `.venv` has it), and Microsoft Word on Windows, or LibreOffice elsewhere.

From this folder, in PowerShell on Windows:

```powershell
..\..\..\backend\.venv\Scripts\python gen_sts_docx.py ..\STS_Template_Students_2026.docx ..\InternSync_STS.md "$PWD\out.docx"
```

```powershell
..\..\tools\word_finish.ps1 -InDocx "$PWD\out.docx" -OutDocx "$PWD\..\InternSync_STS_v1.1.docx" -OutPdf "$PWD\..\InternSync_STS_v1.1.pdf"
```

Without Word:

```bash
python3 gen_sts_docx.py ../STS_Template_Students_2026.docx ../InternSync_STS.md out.docx
```

```bash
python3 ../../tools/lo_finish.py out.docx ../InternSync_STS_v1.1.docx ../InternSync_STS_v1.1.pdf
```

Then delete `out.docx` and copy the PDF to [`../../Final_Submission`](../../Final_Submission/). Word needs absolute paths, hence `$PWD`.

# InternSync – Final Presentation

14 slides for the final presentation (about 15 minutes with the [demonstration](../Demo_Script.md)), with speaker notes.

| **What** | **Where** |
|:---|:---|
| PDF, one page per slide | [`Final_Submission/InternSync_Final_Presentation.pdf`](../Final_Submission/InternSync_Final_Presentation.pdf) |
| PowerPoint, with the speaker notes | [`Final_Submission/InternSync_Final_Presentation.pptx`](../Final_Submission/InternSync_Final_Presentation.pptx): each slide is a picture, so its text is not edited in PowerPoint |
| The slides (edit these) | `slides/<id>.html`, one file per slide; the order, sections, and typefaces in `deck.json`; the two screenshots in `images/` |
| The deck in Claude | https://claude.ai/artifact/3KnHXL8q7QgWXN1xwaynKp, private to its owner: the same slides, shown and edited in the browser, with its own PowerPoint and PDF download |

The slide files are copies of the Claude deck (Dec 13, 2026). A change is made in both, or made in the deck and copied here.

## Build

From the repository root, after `npm ci` and `npx playwright install chromium` in `frontend/`:

```bash
node docs/Presentation/build/export_slides.mjs     # the PDF, and the slide pictures with the notes in build/png
pip install python-pptx
python docs/Presentation/build/make_pptx.py         # the PowerPoint file from those pictures
```

`export_slides.mjs` loads the typefaces from Google Fonts, so it needs the internet. The deck's own arrows and icons are drawn with plain CSS and small SVG icons, so they look nearly, not exactly, as in Claude.

## Slides

| **No.** | **Slide** | **Content** |
|:--:|:---|:---|
| 1 | cover | InternSync, Group 3 |
| 2 | problem | Four problems of training today |
| 3 | users | The five users and what each gets |
| 4 | solution | From registration to certificate |
| 5 | process | Plan-driven, five increments |
| 6 | architecture | Web app, API, database; live at internsync.tech |
| 7 | ai | Skills, matching, and similarity: advisory and explained |
| 8 | demo | The live demonstration in seven steps |
| 9 | quality | Tests, permission checks, requirements traced |
| 10 | accuracy | AI results on the held-out sets |
| 11 | speed | Measured times against their limits |
| 12 | security | Access, scans, privacy |
| 13 | lessons | Lessons and open items |
| 14 | thanks | Questions |

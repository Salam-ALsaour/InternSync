"""The final presentation as a PowerPoint file, from the pictures that export_slides.mjs made.

    pip install python-pptx
    python docs/Presentation/build/make_pptx.py

Each slide is the 1920 x 1080 picture of the deck's slide, full screen, with its speaker notes. The text is not
editable in PowerPoint; edit the slide files in docs/Presentation/slides (or the Claude deck) and build again.
"""

import json
from pathlib import Path

from pptx import Presentation
from pptx.util import Emu

HERE = Path(__file__).resolve().parent
PNG = HERE / "png"
OUT = HERE.parents[1] / "Final_Submission" / "InternSync_Final_Presentation.pptx"

WIDTH, HEIGHT = Emu(12192000), Emu(6858000)  # 13.333 x 7.5 in, 16:9


def main() -> None:
    notes = json.loads((PNG / "notes.json").read_text(encoding="utf-8"))
    deck = Presentation()
    deck.slide_width, deck.slide_height = WIDTH, HEIGHT
    blank = deck.slide_layouts[6]
    for number, slide_notes in enumerate(notes, start=1):
        picture = PNG / f"{number:02d}_{slide_notes['id']}.png"
        slide = deck.slides.add_slide(blank)
        slide.shapes.add_picture(str(picture), 0, 0, width=WIDTH, height=HEIGHT)
        slide.notes_slide.notes_text_frame.text = slide_notes["notes"]
    deck.core_properties.title = "InternSync – Final Presentation"
    deck.core_properties.author = "Group 3"
    deck.save(OUT)
    print(f"{len(notes)} slides -> Final_Submission/{OUT.name}")


if __name__ == "__main__":
    main()

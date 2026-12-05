# Manim scenes

Handwritten text overlays and a graded 1832 plate push used in the Hollow Hark episode 6 bakeoff.

Install the Homemade Apple font from `fonts/` (or from Google Fonts) so Manim can find `font="Homemade Apple"`.

```bash
pip install -r requirements.txt
manim -qh dream_text.py DreamText
HID=H2 manim -qh hand.py Hand
python3 comp.py out/dream-plate.mp4
```

# Family guide kit (Units 10–15)

`build_guides.py` writes `parent-guide-unit-10.html` through `parent-guide-unit-15.html` at the repo root.
It copies the `<head>` (fonts and CSS) from `parent-guide-unit-9.html`, so all the guides share one style.
The guide text lives in the `UNITS` dictionary in the script. Make changes there, then rebuild:

```
python3 tools/family-guides/build_guides.py .
```

Unit 9's guide is hand-made and is not touched by this script.
Built 4 Dec 2026 for the Canvas IMSCC packages. Keep the wording free of any platform name for practice and checks
("linked in the Canvas module"), because the same pages are used in the standard course and in the Goblins course.

#!/usr/bin/env python3
"""Which lesson sections still have no picture in the handwritten notes.

1. Run this query (Supabase) and save the result rows as a JSON array in a file:

select c.track, m.code, count(*) n,
       json_agg(json_build_array(l.title, s.title, l.status = 'published')) bare
from courses c
join modules m on m.course_id = c.id
join lessons l on l.module_id = m.id
join lesson_sections s on s.lesson_id = l.id
where coalesce(s.body, '') not like '%](/media/%'
group by 1, 2;

2. python3 scripts/note-coverage.py rows.json   (from the repo root)
"""
import glob, json, os, sys

rows = json.load(open(sys.argv[1]))
figs = {}
for f in glob.glob("lib/noteFigures/*.json"):
    figs.update(json.load(open(f)))

missing_files = sorted({p["name"] for v in figs.values() for p in v
                        if p["name"].startswith("nf-")
                        and not os.path.exists(f"private-assets/lessons/{p['name']}.webp")})
print("figure keys with no image file:", len(missing_files), missing_files[:5])

for r in sorted(rows, key=lambda r: (r["track"], r["code"])):
    bare = published = 0
    for lesson, section, is_published in r["bare"]:
        if f"{r['code']}|{lesson}|{section}" not in figs and f"{r['code']}|{lesson}" not in figs:
            bare += 1
            published += bool(is_published)
    if bare:
        print(r["track"], r["code"], f"{bare} sections without a picture ({published} published)")
    else:
        print(r["track"], r["code"], "done")

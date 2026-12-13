"""Write review/QA-REPORT.md from the two viewer-facing checks (run them first):
  px5-qa-captions.py  -> review/qa-captions.json   (caption sync against the render's own audio)
  px5-qa-layout.mjs   -> review/qa-layout.json     (overlaps, covered text, clipping, off-frame, leftovers)
Usage: python3 -I px5-qa-report.py <project> [render-name]
Optional review/qa-notes.json {"cap41": "why it is fine", "layout:<kind>|<text>": "..."}: a flag that was checked by hand
against the audio or the frame (an ASR spelling, a merged word) is listed as CHECKED with the note and no longer blocks PASS.
Never write a note without checking the flag first.
"""
import json, os, sys

proj = os.path.abspath(sys.argv[1]); name = sys.argv[2] if len(sys.argv) > 2 else ''
cap = json.load(open(os.path.join(proj, 'review/qa-captions.json')))
lay = json.load(open(os.path.join(proj, 'review/qa-layout.json')))
_np = os.path.join(proj, 'review/qa-notes.json'); notes = json.load(open(_np)) if os.path.isfile(_np) else {}
s = cap['summary']; flags = s['flags']; bad = [c for c in cap['captions'] if c['flags']]
fmt = lambda t: f"{int(t // 60)}:{t % 60:04.1f}"
L = [f"# QA report{': ' + name if name else ''}", '',
     '## 1. Captions vs. voice (measured on the finished render)', '',
     f"- Captions checked: {s['captions']}; matched to the spoken audio: {s['matched']}.",
     f"- Timing: captions appear {s['lead_median']} s before the first word (median)"
     + (f"; 80 % of them between {s['lead_p10_p90'][0]} and {s['lead_p10_p90'][1]} s." if s.get('lead_p10_p90') else '.'),
     f"- Problems: late {flags['late']}, early {flags['early']}, cut off before the words end {flags['cut']}, "
     f"too brief to read {flags['brief']}, blink between captions {flags['flicker']}, wrong text {flags['unmatched']}.", '']
for c in bad:
    n = notes.get(f"cap{c['i']}")
    L.append(f"  - {'CHECKED, fine: ' if n else ''}{fmt(c['in'])} cap{c['i']} ({', '.join(c['flags'])}): \"{c['text']}\" lead {c.get('lead')} s, tail {c.get('tail')} s" + (f". {n}" if n else ''))
issues = lay['issues']
L += ['', f"## 2. Motion and layout (every {lay['step']} s of the timeline, measured in the compiled page)", '']
if not issues:
    L.append('- No overlapping text, no text covered by another element, no clipped text, nothing off the frame or in the '
             'caption area, no text spilling out of its card, no leftovers from a previous chapter.')
for i in issues:
    n = notes.get(f"layout:{i['kind']}|{i['text']}")
    L.append(('CHECKED, fine: ' if n else '') + f"- {fmt(i['from'])}-{fmt(i['to'])} {i['kind']} ({i['ch']}): {i['text']}" + (f" under {i['by']}" if i.get('by') else '') + (f". {n}" if n else ''))
open_c = [c for c in bad if f"cap{c['i']}" not in notes]
open_l = [i for i in issues if f"layout:{i['kind']}|{i['text']}" not in notes]
L += ['', '## Verdict', '',
      ('PASS: nothing a viewer would notice was found' + (f" ({len(bad) + len(issues)} flag(s) checked by hand, see above)." if bad or issues else '.'))
      if not open_c and not open_l else f'ATTENTION: {len(open_c)} caption and {len(open_l)} layout item(s) above.', '']
open(os.path.join(proj, 'review/QA-REPORT.md'), 'w').write('\n'.join(L))
print('\n'.join(L))

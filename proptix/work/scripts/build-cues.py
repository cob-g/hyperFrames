"""Sound-effect cue sheet (S00-S02 style proof; extended per scene later).

Each cue names the visual hit it serves (global seconds). The sound's own hit point
(work/sfx/sfx.json "hit") is placed LEAD seconds before that visual hit (1.5 frames).
Checks: at most one accent per second; no accent peak inside a key spoken word.
Writes work/audio/cues.json. Run: python3 work/scripts/build-cues.py [end_seconds]
"""
import json, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
END = float(sys.argv[1]) if len(sys.argv) > 1 else 485.4
SFX = json.load(open(ROOT / "work/sfx/sfx.json"))
K = json.loads(re.search(r"window.K = (\{.*?\});", (ROOT / "hf/timing.js").read_text(), re.S).group(1))
F = 1 / 30
LEAD = 1.5 * F
hit = lambda t: t - F  # visual lands 1 frame before the onset (matches hf/shared.js)
ACCENTS = {"whoosh-a", "whoosh-b", "whoosh-air", "swish-up", "sub-drop", "stamp", "swipe", "soft-hit", "chime"}  # the riser is the build into its soft hit, counted with it

cues = []
def cue(sound, vis, gain, note, anchor=""):
    s = SFX[sound]
    cues.append({"sound": sound, "visualHit": round(vis, 3), "start": round(vis - LEAD - s["hit"], 3), "gainDb": gain,
                 "note": note, "anchor": anchor, "file": s["file"], "duration": s["duration"], "accent": sound in ACCENTS})

def typing(text, t0, note):
    # one soft key per typed character, 1 frame before it appears (hf/shared.js bubble(): t0 + 0.18 + i/18)
    for i, ch in enumerate(text, start=1):
        vis = t0 + 0.18 + i / 18
        cue(f"key-{(i * 7 + len(text)) % 6}", vis, -23 if ch == " " else -21, note, "")

# ---------------- S00 cold open: 3D glide over the proptix.ai hero (lifts in work/scripts/build-glide.py)
cue("ambient-pad", LEAD, -27, "S00 quiet ambient bed under the glide, fades into the riser", "")
# modern UI/motion palette, timed to the lifts in build-glide.py (start times: bar 0.12, headline 0.75/0.90,
# subline 1.20, buttons 1.60 left / 1.72 right, hero card 2.30; card reaches hover height at 3.55)
cue("swish-up", 0.42, -17, "S00 navigation bar lifts off the page (swish peaks as it rises)", "")
cue("pop-e5", 0.75, -20, "S00 headline line 1 lifts", "")
cue("pop-a5", 0.90, -20, "S00 headline line 2 lifts", "")
cue("glass-tap", 1.20, -22, "S00 subline lifts", "")
cue("pop-cs5-left", 1.60, -19, "S00 'Try For Free' lifts (left)", "")
cue("pop-e5-right", 1.72, -19, "S00 'Request A Demo' lifts (right)", "")
cue("sub-drop", 2.30, -15, "S00 hero card lifts (low whoomp)", "")
cue("digital-shimmer", 3.45, -24, "S00 hero card settles into its hover", "")
cue("riser", 8.27, -19, "S00 riser into title", "")
cue("soft-hit", 8.27, -14, "S00 title hit: Welcome to Operator", "")
# ---------------- S01 welcome
cue("chime", 10.60 + LEAD, -16, "S01 chapter chime (cut to the desk)", "gap after 'Operator.'")
cue("pop", hit(K["p1_first"]), -19, "S01 card: First pipeline", "first")
cue("pop", hit(K["p1_existing"]), -19, "S01 card: Existing opportunity", "existing")
cue("pop", hit(K["p1_same"]) + 0.1, -18, "S01 cards merge: Same goal", "same")
cue("whoosh-b", 23.2667, -21, "S01 cut to the icons", "")
cue("pop", hit(K["p1_direction"]), -19, "S01 icon: Direction", "direction")
cue("pop", hit(K["p1_next"]), -19, "S01 icon: Next decision", "next decision")
cue("pop", hit(K["p1_support"]), -19, "S01 icon: Support", "support")
cue("whoosh-a", 29.40, -21, "S01 back to the desk", "")
for k, n in (("p1_how", "04 How it works"), ("p1_expect", "09 What we expect"), ("p1_firstaction", "11 Your first action")):
    cue("whoosh-b", hit(K[k]) - 0.04, -19, f"S01 preview flash {n}", k)
cue("whoosh-a", 39.50, -21, "S01 form slides in", "")
for i in range(4):
    cue("pop", hit(K["p1_start"]) + i * 0.24 + 0.38, -24, f"S01 form field {i + 1} fills", "start from zero")
cue("whoosh-b", 43.20, -21, "S01 back to the desk", "")
cue("pop", hit(K["p1_nextword"]), -17, "S01 corner checklist appears", "what matters next")
# ---------------- S02 execution
cue("chime", 47.2667 + LEAD, -16, "S02 chapter chime", "pause before 'The Operator'")
typing("So... more videos to watch?", K["p2_the"] - 1.75, "S02 bubble typing")
cue("pop", hit(K["p2_execution"]) + 0.5, -16, "S02 gag: playlist slams in", "")
cue("click", K["p2_content_end"] - 0.02 - 0.07, -21, "S02 cursor deletes the playlist", "")
cue("swipe", K["p2_content_end"] - 0.02, -14, "S02 gag swiped away (6 frames)", "after 'content'")
cue("whoosh-a", 55.60, -21, "S02 cut to the tilted product macro", "")
for k, n in (("p2_strategy", "Strategy"), ("p2_opps", "Opportunities"), ("p2_rhythm", "Rhythm")):
    cue("pop", hit(K[k]), -19, f"S02 tag: {n}", k)
cue("whoosh-b", 60.70, -21, "S02 cut to the three strips", "")
for k, n in (("p2_clarity", "Clarity"), ("p2_action", "Action"), ("p2_evidence", "Evidence")):
    cue("pop", hit(K[k]), -19, f"S02 strip: {n}", k)
cue("stamp", K["p2_evidence_end"] + 0.06 + 0.12, -15, "S02 evidence strip stamped", "after 'evidence'")
# Clarity wipe stays silent: it continues the strip shot and sits 0.7 s after the evidence stamp
for k, n in (("p2_actionmeans", "Action"), ("p2_evidencemeans", "Evidence")):
    cue("whoosh-a", hit(K[k]) - 0.07, -22, f"S02 definition wipe: {n}", "peak before the word")
cue("stamp", K["p2_felt_end"] + 0.08 + 0.12, -15, "S02 evidence tray: document stamped", "after 'felt'")
cue("pop", hit(K["p2_some"]), -18, "S02 decision card: Walking away from a deal: progress?", "Some weeks")
cue("pop", hit(K["p2_progress"]), -19, "S02 option: Progress a deal", "progress a deal")
cue("pop", hit(K["p2_decide"]), -19, "S02 option: Walk away", "decide not to proceed")
cue("stamp", hit(K["p2_both"]), -14, "S02 decision answer stamps: Both count", "Both")

def H(k): return hit(K[k])
# ---------------- S03 five outcomes (hf/s03, O = 91.2)
cue("chime", 91.2 + LEAD, -16, "S03 chapter chime", "pause before 'By the end'")
cue("whoosh-b", 93.9, -21, "S03 cut to the sidebar beside the laptop", "")
cue("pop", H("p3_five") + 0.05, -24, "S03 five empty outcome slots", "five things")
for k, n in (("p3_situation", "Situation & strategy"), ("p3_90", "One 90-day objective"), ("p3_weekly", "Weekly rhythm"), ("p3_support", "Support route"), ("p3_firstaction", "First action")):
    cue("pop", H(k), -19, f"S03 outcome lands: {n}", k)
cue("tick", H("p3_proptix"), -22, "S03 profile check: reflected in Proptix", "Proptix")
cue("pop-e5", H("p3_owner"), -23, "S03 action card: owner", "owner")
cue("pop-a5", H("p3_date"), -23, "S03 action card: date", "date")
cue("whoosh-a", 102.2333, -25, "S03 camera angle change", "")
cue("whoosh-a", 110.6333, -25, "S03 camera angle change", "")
for i in range(5):
    cue("tick", H("p3_complete") + 0.08 + i * 0.1, -23, f"S03 outcome {i + 1} turns into a check", "complete")
cue("whoosh-b", 122.8667, -22, "S03 cut to the desk edge", "")
cue("sparkle", 123.20, -20, "S03 gag: the '100% watched' trophy is offered", "not simply")
cue("click", 124.50, -20, "S03 gag: the cursor nudges the trophy", "")
cue("sub-drop", 125.25, -17, "S03 gag: the trophy drops off the desk", "after 'videos'")
cue("pop", H("p3_current"), -20, "S03 chip: Details current", "current")
cue("pop", H("p3_clear2"), -20, "S03 chip: Plan clear", "clear")
cue("whoosh-air", H("p3_move") + 0.45, -18, "S03 speed streaks: move through quickly", "")
cue("pop", 130.08, -22, "S03 corner checklist arrives", "")
cue("tick", K["p3_quickly_end"] + 0.04, -15, "S03 checklist box 1 ticks", "after 'quickly'")
# ---------------- S04 one connected environment (O = 131.4)
cue("chime", 131.4 + LEAD, -16, "S04 chapter chime", "pause before 'Your learning'")
cue("pop", H("p4_learning"), -19, "S04 card: Learning", "learning")
cue("pop", H("p4_property"), -21, "S04 tag: Property activity", "property activity")
cue("pop", H("p4_coaching"), -19, "S04 card: Coaching", "coaching")
cue("sparkle", H("p4_together") + 0.3, -23, "S04 the line joins them", "work together")
cue("glass-tap", H("p4_separate") + 0.5, -24, "S04 cards snap back together", "")
cue("whoosh-b", 138.5333, -22, "S04 cut: desk push-in", "")
cue("pop", H("p4_proptix"), -18, "S04 Proptix logo", "Proptix")
for k in ("p4_strategy", "p4_opps", "p4_analysis", "p4_plans", "p4_actions"):
    cue("pop", H(k), -20, f"S04 tag: {k[3:]}", k)
cue("whoosh-a", 144.9, -22, "S04 cut: learn / manage / ask", "")
cue("pop", H("p4_resources") + 0.05, -21, "S04 column: Learn the process", "learning resources")
cue("pop", H("p4_process") + 0.75, -22, "S04 column: Manage the work", "")
cue("pop", H("p4_live"), -21, "S04 column: Ask for support", "live support")
for k in ("p4_membership", "p4_decisionsw", "p4_blockers"):
    cue("pop", H(k), -21, f"S04 chip: {k[3:]}", k)
cue("whoosh-b", 154.5, -24, "S04 cut: voice puck", "")
say = [H("p4_same"), H("p4_story"), H("p4_overover"), H("p4_overover") + 0.36, H("p4_over2"), H("p4_over2") + 0.16]
for i, t in enumerate(say):
    cue("pop-e5" if i % 2 == 0 else "pop-a5", t, -18, f"S04 gag: the same story, copy {i + 1}", "same story over and over")
cue("swipe", 159.46, -15, "S04 gag: the copies collapse into one record", "after 'over'")
cue("pop", 159.70, -19, "S04 property record card", "")
cue("digital-shimmer", H("p4_review"), -24, "S04 the record is reviewed (scan)", "review")
cue("pop", H("p4_currentw"), -20, "S04 chip: Updated", "current")
cue("glass-tap", H("p4_records"), -21, "S04 more records stack behind", "real property records")
cue("pop", H("p4_ask") + 0.1, -20, "S04 chip: Support", "ask for support")
# ---------------- S05 five Launch lessons (O = 166.6)
cue("chime", 166.6 + LEAD, -16, "S05 chapter chime", "pause before 'This Launch'")
cue("pop-a5", 166.66, -15, "S05 gag: 7-DAY CHALLENGE!!! slams in", "")
cue("glass-tap", 166.98, -20, "S05 gag sticker: DAY 1 OF 7", "")
cue("glass-tap", 167.12, -20, "S05 gag sticker: NO DAYS OFF!", "")
sw5 = H("p5_this") - 0.12
cue("click", sw5 - 0.07, -21, "S05 gag: the cursor grabs the banner", "")
cue("swipe", sw5, -14, "S05 gag swiped away (6 frames)", "before 'This'")
cue("whoosh-a", H("p5_five"), -22, "S05 the giant numbered list tilts in", "five focused lessons")
for i in range(5):
    cue("pop", H("p5_five") + i * 0.07, -25, f"S05 list row {i + 1} (ghost)", "")
for k, n in (("p5_first", "1 Welcome to Operator"), ("p5_confirm", "2 Confirm your strategy"), ("p5_90", "3 90-day execution plan"), ("p5_orbit", "4 Orbit"), ("p5_activate", "5 Activate")):
    cue("pop", H(k), -19, f"S05 lesson lands: {n}", k)
cue("pop-e5", H("p5_here"), -20, "S05 pin: You are here", "you are here")
cue("whoosh-a", 191.63, -25, "S05 camera eases back", "")
cue("whoosh-b", H("p5_these"), -24, "S05 the whole list in view", "These lessons")
cue("sparkle", H("p5_framework") - 0.5, -22, "S05 the framework outline draws", "")
cue("pop", H("p5_framework"), -21, "S05 label: Framework", "framework")
typing("So I wait till Lesson 5?", 195.2733, "S05 bubble typing")
cue("whoosh-a", 196.8667, -22, "S05 cut: Launch and your deal, side by side", "")
for i in range(5):
    cue("pop", 196.9667 + i * 0.07, -25, f"S05 Launch node {i + 1}", "")
cue("pop-e5", 197.4167, -21, "S05 pin: You", "")
cue("pop", H("p5_waiting"), -23, "S05 the second track draws", "waiting room")
cue("pop", H("p5_opportunity"), -19, "S05 card: Opportunity", "opportunity")
cue("whoosh-air", H("p5_keep"), -24, "S05 the deal keeps moving", "keep progressing")
cue("pop", H("p5_support"), -20, "S05 chip: Support", "relevant support")
for i in range(5):
    cue("tick", H("p5_completelaunch") + i * 0.13 + 0.04, -22, f"S05 Launch node {i + 1} completes", "complete Launch")
# ---------------- S06 Orbit (O = 205.0667)
cue("chime", 205.0667 + LEAD, -16, "S06 chapter chime", "pause before 'Orbit'")
cue("sparkle", H("p6_orbit"), -21, "S06 the Orbit ring draws", "Orbit")
for k in ("p6_learning", "p6_live", "p6_accountability", "p6_coaching", "p6_property"):
    cue("pop", H(k), -20, f"S06 satellite: {k[3:]}", k)
cue("digital-shimmer", H("p6_week"), -23, "S06 a light travels the ring: week after week", "")
cue("glass-tap", H("p6_together") + 0.1, -21, "S06 spokes: come together", "")
typing("Must I finish everything first?", 214.95, "S06 bubble typing")
cue("whoosh-b", 216.8333, -22, "S06 cut: the desk", "")
cue("pop", H("p6_every"), -20, "S06 card: Resources (partly done)", "every resource")
cue("pop-a5", H("p6_participate"), -18, "S06 chip: Participate", "participate")
cue("whoosh-a", 221.4333, -22, "S06 cut: the fork", "")
q2 = H("p6_live2") - 0.3
for t, n in ((221.4333, "You"), (H("p6_more"), "Need more opportunities?"), (H("p6_7day"), "7-day deal cycle"), (H("p6_sourcing"), "Sourcing"),
             (H("p6_analysis"), "Analysis"), (q2, "Have a live property?"), (H("p6_execution"), "Execution resources"), (H("p6_stage"), "Matched to its stage")):
    cue("pop", t, -21, f"S06 fork: {n}", "")
cue("tick", H("p6_stage") + 0.35, -23, "S06 the current stage lights", "")
cue("whoosh-air", q2 - 0.4, -26, "S06 camera moves to the lower branch", "")
cue("whoosh-b", 233.9, -22, "S06 cut: modules vs the next step", "")
for i in range(7):
    cue("tick", 233.9 + 0.9 + i * 0.32, -25, f"S06 module box {i + 1} ticked", "")
cue("swish-up", H("p6_next") + 0.45, -18, "S06 arrow: Next evidence-based step", "after 'next'")
cue("swipe", H("p6_not"), -16, "S06 the tick boxes fall away", "not how many modules")
# ---------------- S07 journey layers (O = 241.0)
cue("chime", 241.0 + LEAD, -16, "S07 chapter chime", "pause before 'It's helpful'")
typing("Wait, which level am I?", 241.1, "S07 bubble typing")
cue("whoosh-air", H("p7_three"), -22, "S07 three layers float apart", "three different ideas")
for k in ("p7_operator", "p7_launch", "p7_stride"):
    cue("glass-tap", H(k), -21, f"S07 rack focus: {k[3:]}", k)
cue("pop", H("p7_support"), -21, "S07 chip: Support available", "support available")
cue("pop", H("p7_enterprise"), -21, "S07 chip: Enterprise Circle", "enterprise circle")
for i in range(6):
    cue("pop-e5", H("p7_stride") + 0.05 + i * 0.07, -26, f"S07 STRIDE letter {i + 1}", "STRIDE")
cue("whoosh-b", H("p7_investment"), -24, "S07 all three layers in view; headline", "")
cue("counter-ticks", H("p7_these") + 0.2, -21, "S07 gag: progress bars race", "These are not competing progress bars")
cue("soft-hit", H("p7_bars") + 0.4, -16, "S07 gag: the bars freeze", "after 'bars'")
cue("pop", H("p7_orbit2"), -20, "S07 tag: Operator, in Orbit", "Operator in Orbit")
cue("pop", H("p7_investigation"), -20, "S07 card: Property A, under investigation", "under investigation")
cue("pop", H("p7_delivery"), -20, "S07 card: Property B, moving toward delivery", "moving toward delivery")
cue("whoosh-air", 273.6667, -24, "S07 cards move to centre", "")
cue("sparkle", H("p7_visible"), -22, "S07 the realities become visible", "visible")
cue("pop", H("p7_right"), -20, "S07 chip: Next action (A)", "right next action")
cue("pop", H("p7_right") + 0.15, -20, "S07 chip: Next action (B)", "")
# ---------------- S08 Proptix workspace (O = 278.7333)
cue("chime", 278.7333 + LEAD, -16, "S08 chapter chime", "pause before 'Your Proptix workspace'")
for k in ("p8_strategy", "p8_outcome", "p8_priorities", "p8_opps", "p8_actions"):
    cue("pop", H(k), -19, f"S08 card: {k[3:]}", k)
cue("whoosh-air", H("p8_together"), -22, "S08 the cards dock together", "together")
cue("whoosh-b", 291.8333, -22, "S08 cut: profile and strategy", "")
cue("click", H("p8_captured"), -18, "S08 captured (shutter)", "captured")
cue("glass-tap", H("p8_captured") + 0.02, -20, "S08 capture flash", "")
cue("pop", H("p8_once"), -20, "S08 chip: Captured once", "once")
cue("tick", H("p8_date") + 0.25, -21, "S08 chip: Up to date", "")
cue("pop", 295.2, -22, "S08 cut: each property (record slides in)", "")
for k in ("p8_analysis", "p8_documents", "p8_status", "p8_milestone"):
    cue("click", H(k), -22, f"S08 tab: {k[3:]}", k)
cue("whoosh-b", 301.5, -22, "S08 cut: the vague task", "")
cue("digital-shimmer", H("p8_specific") + 0.12, -22, "S08 the task rewrites itself", "specific enough")
cue("pop", H("p8_specific") + 0.45, -21, "S08 chip: Owner", "")
cue("pop", H("p8_specific") + 0.6, -21, "S08 chip: Due date", "")
cue("tick", H("p8_completion"), -21, "S08 Done when", "completion")
cue("whoosh-a", 305.9, -22, "S08 cut: tiles", "")
for i in range(3):
    cue("pop", H("p8_available") + i * 0.08, -23, f"S08 dotted tile 'Coming' {i + 1}", "become available")
cue("sparkle", H("p8_connected"), -23, "S08 the tiles connect", "more connected")
cue("glass-tap", H("p8_notyet"), -23, "S08 a Coming tile pulses", "not yet available")
cue("whoosh-b", 312.1333, -22, "S08 cut: the desk", "")
cue("pop", H("p8_tools"), -20, "S08 chip: Current Proptix tools", "current Proptix tools")
cue("pop", H("p8_support"), -20, "S08 chip: Agreed support process", "agreed support process")
cue("pop", 314.05, -22, "S08 corner checklist arrives", "")
cue("tick", 315.68, -15, "S08 checklist box 2 ticks", "after 'process'")
# ---------------- S09 weekly rhythm (O = 315.8667)
cue("chime", 315.8667 + LEAD, -16, "S09 chapter chime", "pause before 'You don't need'")
typing("So... meetings all week?", 315.9267, "S09 bubble typing")
cue("counter-ticks", 318.55, -22, "S09 a week fills with meetings", "all week")
cue("whoosh-air", H("p9_active"), -23, "S09 the meetings pop down to four", "")
cue("glass-tap", H("p9_active") + 0.35, -22, "S09 four blocks remain", "")
for k in ("p9_most", "p9_research", "p9_session", "p9_review"):
    cue("pop", H(k), -19, f"S09 loop node: {k[3:]}", k)
for k in ("p9_decision", "p9_second", "p9_specialist", "p9_done", "p9_blocked", "p9_comes"):
    cue("pop", H(k), -22, f"S09 detail: {k[3:]}", k)
cue("whoosh-b", 324.2667, -24, "S09 cut: desk (research)", "")
cue("whoosh-a", 341.7333, -22, "S09 cut: the activity graph", "")
cue("counter-ticks", H("p9_frantic"), -17, "S09 gag: a frantic burst", "frantic activity")
cue("pop-a5", H("p9_frantic"), -17, "S09 gag label: Frantic!!", "")
cue("flatline", H("p9_two"), -20, "S09 gag: two weeks of silence (flatline)", "two weeks of silence")
cue("cricket", 348.45, -22, "S09 gag: a single cricket", "")
c49 = H("p9_purpose") + 0.65
for i in range(5):
    cue("tick", c49 + 0.45 + i * 0.5, -24, f"S09 progress milestone {i + 1}", "")
cue("pop", H("p9_measurable"), -20, "S09 label: Measurable progress", "measurable progress")
cue("whoosh-air", H("p9_not"), -26, "S09 report pages fade", "")
# ---------------- S10 right support (O = 355.5)
cue("chime", 355.5 + LEAD, -16, "S10 chapter chime", "pause before 'The fastest way'")
typing("Who do I even ask?", 355.56, "S10 bubble typing")
cue("whoosh-a", 360.3, -22, "S10 cut: four lanes", "")
cue("pop-e5", H("p10_clear"), -18, "S10 the question mark", "clear question")
for a, r, n in (("p10_sourcing", "p10_dealclinic", "Deal Clinic"), ("p10_strategic", "p10_review", "Strategy review"),
                ("p10_funding", "p10_specialist", "Qualified specialist"), ("p10_platform", "p10_technical", "Technical support")):
    cue("pop", H(a), -21, f"S10 question card appears ({n})", a)
    cue("pop-a5", H(r), -18, f"S10 question lands in its lane: {n}", r)
cue("whoosh-b", 380.4667, -22, "S10 cut: desk", "")
for k in ("p10_record", "p10_assumptions", "p10_documents", "p10_decision"):
    cue("tick", H(k) + 0.33, -17, f"S10 bring: {k[4:]}", k)
cue("whoosh-a", 389.5, -22, "S10 cut: scattered pieces", "")
for i in range(8):
    cue("pop", 389.5 + i * 0.05, -26, f"S10 puzzle piece {i + 1}", "")
cue("glass-tap", H("p10_constraint"), -18, "S10 the real constraint lights", "real constraint")
cue("pop-e5", H("p10_reconstructing") + 0.45, -18, "S10 the pieces become one record", "")
# ---------------- S11 first practical action (O = 394.5333; music is pad only)
cue("chime", 394.5333 + LEAD, -19, "S11 chapter chime (soft)", "pause before 'Your action'")
cue("pop", H("p11_open"), -22, "S11 chip: Open Proptix", "Open Proptix")
cue("digital-shimmer", 401.08, -22, "S11 the Situation & Strategy card settles in", "")
for k in ("p11_experience", "p11_strategy", "p11_goals", "p11_financial", "p11_targets", "p11_current"):
    cue("tick", H(k), -26, f"S11 field: {k[4:]}", k)
for i in range(3):
    cue("tick", H("p11_confirm") + i * 0.14, -20, f"S11 tag: Confirm ({i + 1})", "Confirm")
cue("pop", H("p11_update"), -21, "S11 tag: Update", "update")
cue("pop", H("p11_mark"), -21, "S11 tag: Uncertain", "mark anything uncertain")
typing("What if I don't know my numbers?", 417.45, "S11 bubble typing")
mf = H("p11_manufacture")
for i in range(10):
    cue(f"key-{i % 6}", mf + i * 0.045, -21, "S11 a suspiciously round figure fills itself in", "manufacture answers")
cue("pop-a5", mf + 0.5, -19, "S11 the figure shakes", "")
cue("click", mf + 1.3, -20, "S11 the cursor selects it", "")
for i in range(6):
    cue(f"key-{(i + 3) % 6}", mf + 1.42 + i * 0.07, -23, "S11 deleted", "")
cue("tick", H("p11_borrowing") + 0.4, -18, "S11 tag: To confirm", "")
cue("sparkle", H("p11_truthful"), -24, "S11 A truthful starting point", "truthful starting point")
cue("whoosh-air", 428.8, -24, "S11 pull back to the desk", "")
cue("pop", H("p11_reliable"), -22, "S11 chip: Reliable information", "reliable information")
# ---------------- S12 before Lesson 2 (O = 433.9)
cue("chime", 433.9 + LEAD, -16, "S12 chapter chime", "pause before 'Before you move forward'")
cue("pop", 434.05, -22, "S12 the checklist arrives", "")
cue("whoosh-air", H("p12_before") + 0.25, -22, "S12 the checklist moves to centre", "")
for k in ("p12_operator", "p12_where", "p12_review"):
    cue("glass-tap", H(k), -24, f"S12 checklist row lights: {k[4:]}", k)
cue("pop", H("p12_ask"), -21, "S12 chip: Where to ask for help", "ask for help")
cue("pop", H("p12_outstanding"), -21, "S12 chip: Questions to resolve", "outstanding questions")
typing("Ten more tasks, right?", 449.0, "S12 bubble typing")
cue("pop-a5", H("p12_you"), -15, "S12 gag: ten new tasks slam in", "")
for i in range(10):
    cue("pop", H("p12_you") + 0.1 + i * 0.05, -26, f"S12 gag: task {i + 1}", "")
cue("swipe", H("p12_one"), -15, "S12 gag: ten collapse to one", "one near-term action")
cue("pop", H("p12_one") + 0.55, -19, "S12 card: one near-term action", "")
cue("pop", H("p12_own"), -20, "S12 chip: Owner: You", "own")
cue("whoosh-a", H("p12_lessonw"), -20, "S12 card: Lesson 2 slides in", "In Lesson 2")
cue("pop", H("p12_90"), -20, "S12 chip: 90-day plan", "90-day plan")
cue("tick", H("p12_realistic"), -19, "S12 chip: Realistic", "realistic")
cue("whoosh-b", 467.85, -22, "S12 callback: the cold-open page", "")
cue("whoosh-air", 469.6, -26, "S12 callback: the page recedes", "")
cue("sparkle", H("p12_building"), -22, "S12 the loop draws: a repeatable way", "")
cue("pop", H("p12_repeatable"), -21, "S12 label: A repeatable way", "repeatable way")
cue("soft-hit", 476.8, -16, "S12 Decisions made", "before 'decisions'")
cue("tick", 476.8 + 0.55, -16, "S12 Decisions made: 1", "")
cue("pop", 477.1, -22, "S12 the checklist returns", "")
cue("glass-tap", H("p12_move"), -23, "S12 box 3 pulses under the cursor", "move forward")
# ---------------- S13 end screen
cue("riser", 479.40, -19, "S13 riser into the end screen", "")
cue("soft-hit", 479.40, -14, "S13 end screen: Complete this action", "")

cues = [c for c in cues if c["start"] < END]
cues.sort(key=lambda c: c["start"])

# ---------------- checks
words = json.load(open(ROOT / "work/vo-words.json"))["words"]
KEYWORDS = {"measured", "content", "consume", "welcome", "operator", "pipeline", "opportunity", "goal", "same", "clarity", "direction",
            "decision", "support", "works", "expect", "action", "zero", "information", "next", "execution", "strategy", "opportunities",
            "rhythm", "evidence", "deal", "why", "specific", "realistic", "investigated", "completed", "busy", "felt", "progress", "risk", "proceed", "both",
            "launch", "outcomes", "objective", "route", "owner", "date", "watched", "videos", "learning", "coaching", "proptix", "environment",
            "story", "records", "lessons", "framework", "waiting", "orbit", "participate", "modules", "membership", "stride", "bars",
            "investigation", "delivery", "workspace", "captured", "milestone", "available", "meetings", "frantic", "silence", "measurable",
            "question", "clinic", "specialist", "constraint", "simple", "confirm", "uncertain", "manufacture", "truthful", "help", "lesson",
            "decisions", "forward", "estimate", "consume", "repeatable"}
problems = []
acc = [c for c in cues if c["accent"]]
for a, b in zip(acc, acc[1:]):
    if b["visualHit"] - a["visualHit"] < 1.0:
        problems.append(f"accents {b['visualHit'] - a['visualHit']:.2f}s apart: {a['sound']} @{a['visualHit']} / {b['sound']} @{b['visualHit']}")
for c in acc:
    peak = c["visualHit"] - LEAD
    for w in words:
        core = re.sub(r"[^a-z]", "", w["text"].lower())
        if core in KEYWORDS and w["start"] - 0.02 <= peak <= w["start"] + 0.3:
            problems.append(f"accent {c['sound']} peak {peak:.2f} on key word '{w['text']}' @{w['start']}")
json.dump({"lead": LEAD, "cues": cues}, open(ROOT / "work/audio/cues.json", "w"), indent=1)
print(f"{len(cues)} cues ({len(acc)} accents) to {END}s")
print("\n".join(problems) or "checks passed: accent spacing >= 1 s, no accent peak on a key word")

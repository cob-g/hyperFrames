"""Write hf/timing.js: named word onsets (global seconds, force-aligned) used by the scene compositions."""
import json, re
from pathlib import Path
ROOT = Path(__file__).resolve().parents[2]
W = json.load(open(ROOT / "work/vo-words.json"))["words"]
def norm(s): return re.sub(r"[^a-z0-9]", "", s.lower())
def find(part, phrase, nth=1):
    pw = [w for w in W if w["part"] == part]; toks = [norm(x) for x in phrase.split()]; c = 0
    for i in range(len(pw)):
        if all(i + k < len(pw) and norm(pw[i + k]["text"]) == toks[k] for k in range(len(toks))):
            c += 1
            if c == nth: return pw[i]["start"], pw[i + len(toks) - 1]["end"]
    raise SystemExit(f"not found: {part} {phrase}")
KEYS = {
 "co_you": ("cold-open", "You"), "co_measured": ("cold-open", "measured"), "co_content": ("cold-open", "content"), "co_consume": ("cold-open", "consume"),
 "p1_welcome": ("part01", "Welcome"), "p1_operator": ("part01", "Operator"), "p1_this": ("part01", "This is the beginning"),
 "p1_whether": ("part01", "Whether"), "p1_first": ("part01", "first serious pipeline"), "p1_pipeline": ("part01", "pipeline"),
 "p1_existing": ("part01", "existing opportunity"), "p1_goal": ("part01", "goal"), "p1_same": ("part01", "same"),
 "p1_clarity": ("part01", "clarity"), "p1_direction": ("part01", "direction"), "p1_next": ("part01", "next decision"),
 "p1_support": ("part01", "support"), "p1_lesson": ("part01", "This lesson"), "p1_how": ("part01", "how the Operator experience works"),
 "p1_expect": ("part01", "what we expect from you"), "p1_firstaction": ("part01", "first meaningful action"),
 "p1_youdonot": ("part01", "You do not"), "p1_start": ("part01", "start from zero"), "p1_repeat": ("part01", "repeat"),
 "p1_we": ("part01", "We will work"), "p1_existinginfo": ("part01", "existing information"), "p1_matters": ("part01", "what matters next"),
 "p1_nextword": ("part01", "next", 2),
 "p2_the": ("part02", "The Operator"), "p2_execution": ("part02", "execution"), "p2_not": ("part02", "not watching"),
 "p2_content": ("part02", "content"), "p2_sake": ("part02", "sake"), "p2_youll": ("part02", "You'll"),
 "p2_strategy": ("part02", "strategy"), "p2_opps": ("part02", "opportunities"), "p2_rhythm": ("part02", "rhythm"),
 "p2_three": ("part02", "three"), "p2_clarity": ("part02", "clarity"), "p2_action": ("part02", "action"), "p2_evidence": ("part02", "evidence"),
 "p2_claritymeans": ("part02", "Clarity means"), "p2_deal": ("part02", "type of deal"), "p2_why": ("part02", "why"),
 "p2_actionmeans": ("part02", "Action means"), "p2_specific": ("part02", "specific"), "p2_realistic": ("part02", "realistic"),
 "p2_evidencemeans": ("part02", "Evidence means"), "p2_investigated": ("part02", "investigated"), "p2_completed": ("part02", "completed"),
 "p2_rather": ("part02", "rather"), "p2_busy": ("part02", "busy"), "p2_felt": ("part02", "felt"),
 "p2_some": ("part02", "Some weeks"), "p2_progress": ("part02", "progress a deal"), "p2_other": ("part02", "Other weeks"),
 "p2_risk": ("part02", "identify a risk"), "p2_decide": ("part02", "decide not to proceed"), "p2_both": ("part02", "Both"),
 "p2_sound": ("part02", "sound progress"),
 # ---- S03 five outcomes
 "p3_by": ("part03", "By the end"), "p3_five": ("part03", "five things"), "p3_clear": ("part03", "clear"),
 "p3_situation": ("part03", "situation"), "p3_strategy": ("part03", "strategy"), "p3_accurately": ("part03", "accurately"),
 "p3_proptix": ("part03", "Proptix"), "p3_youhave": ("part03", "You have one"), "p3_90": ("part03", "90-day"), "p3_objective": ("part03", "objective"),
 "p3_understand": ("part03", "understand"), "p3_weekly": ("part03", "weekly"), "p3_rhythm": ("part03", "rhythm"),
 "p3_youknow": ("part03", "You know which"), "p3_support": ("part03", "support route"), "p3_question": ("part03", "question"),
 "p3_and": ("part03", "And your first"), "p3_firstaction": ("part03", "first action"), "p3_recorded": ("part03", "recorded"),
 "p3_owner": ("part03", "owner"), "p3_date": ("part03", "date"), "p3_launch": ("part03", "Launch is complete"),
 "p3_complete": ("part03", "complete"), "p3_outcomes": ("part03", "outcomes exist"), "p3_not": ("part03", "not simply"),
 "p3_watched": ("part03", "watched"), "p3_videos": ("part03", "videos"), "p3_if": ("part03", "If your details"),
 "p3_current": ("part03", "current", 3), "p3_plan": ("part03", "plan is clear"), "p3_clear2": ("part03", "clear", 2),
 "p3_move": ("part03", "move through"), "p3_process": ("part03", "process"), "p3_quickly": ("part03", "quickly"),
 # ---- S04 one connected environment
 "p4_learning": ("part04", "learning"), "p4_property": ("part04", "property activity"), "p4_coaching": ("part04", "coaching"),
 "p4_together": ("part04", "work together"), "p4_rather": ("part04", "rather"), "p4_separate": ("part04", "separate places"),
 "p4_proptix": ("part04", "Proptix is"), "p4_environment": ("part04", "working environment"), "p4_strategy": ("part04", "strategy"),
 "p4_opps": ("part04", "opportunities"), "p4_analysis": ("part04", "analysis"), "p4_plans": ("part04", "plans"), "p4_actions": ("part04", "actions"),
 "p4_resources": ("part04", "The learning resources"), "p4_process": ("part04", "process"), "p4_live": ("part04", "live support"),
 "p4_membership": ("part04", "membership"), "p4_decisions": ("part04", "better informed decisions"), "p4_blockers": ("part04", "resolve blockers"),
 "p4_principle": ("part04", "The important principle"), "p4_same": ("part04", "same story"), "p4_overover": ("part04", "over and over"),
 "p4_review": ("part04", "Review the information"), "p4_current": ("part04", "keep it current"), "p4_refer": ("part04", "refer back"),
 "p4_records": ("part04", "real property records"), "p4_ask": ("part04", "ask for support"),
 "p4_currentw": ("part04", "current"), "p4_decisionsw": ("part04", "decisions"), "p4_recordsw": ("part04", "records"),
 "p4_story": ("part04", "story"), "p4_over2": ("part04", "over", 2), "p4_important": ("part04", "important"),
 # ---- S05 five Launch lessons
 "p5_this": ("part05", "This Launch"), "p5_five": ("part05", "five focused lessons"), "p5_first": ("part05", "First"),
 "p5_here": ("part05", "you are here"), "p5_next": ("part05", "Next"), "p5_confirm": ("part05", "confirm your strategy"),
 "p5_then": ("part05", "Then"), "p5_90": ("part05", "90-day"), "p5_after": ("part05", "After that"), "p5_orbit": ("part05", "Orbit"),
 "p5_finally": ("part05", "Finally"), "p5_activate": ("part05", "activate"), "p5_these": ("part05", "These lessons"),
 "p5_framework": ("part05", "framework"), "p5_aligned": ("part05", "aligned"), "p5_they": ("part05", "They are not"),
 "p5_waiting": ("part05", "waiting room"), "p5_opportunity": ("part05", "opportunity"), "p5_keep": ("part05", "keep progressing"),
 "p5_support": ("part05", "relevant support"), "p5_completelaunch": ("part05", "complete Launch"),
 # ---- S06 Orbit
 "p6_orbit": ("part06", "Orbit"), "p6_week": ("part06", "week after week"), "p6_after": ("part06", "after"), "p6_week2": ("part06", "week", 2),
 "p6_learning": ("part06", "learning"), "p6_live": ("part06", "live sessions"), "p6_accountability": ("part06", "accountability"),
 "p6_coaching": ("part06", "coaching"), "p6_property": ("part06", "property decisions"), "p6_together": ("part06", "come together"),
 "p6_youdonot": ("part06", "You do not"), "p6_finish": ("part06", "finish"), "p6_every": ("part06", "every resource"), "p6_participate": ("part06", "participate"),
 "p6_if": ("part06", "If you need"), "p6_more": ("part06", "more opportunities"), "p6_7day": ("part06", "7-day deal cycle"),
 "p6_sourcing": ("part06", "sourcing"), "p6_analysis": ("part06", "analysis"), "p6_if2": ("part06", "If you have"), "p6_live2": ("part06", "live property"),
 "p6_execution": ("part06", "execution resources"), "p6_stage": ("part06", "match its stage"), "p6_focus": ("part06", "Your focus"),
 "p6_next": ("part06", "next evidence-based step"), "p6_not": ("part06", "not how many"), "p6_modules": ("part06", "modules"), "p6_tick": ("part06", "tick off"),
 # ---- S07 journey layers
 "p7_separate": ("part07", "separate"), "p7_three": ("part07", "three different ideas"), "p7_operator": ("part07", "Operator is"),
 "p7_membership": ("part07", "membership"), "p7_support": ("part07", "support available"), "p7_launch": ("part07", "Launch and Orbit"),
 "p7_orbit": ("part07", "Orbit"), "p7_enterprise": ("part07", "enterprise circle"), "p7_stride": ("part07", "STRIDE"),
 "p7_records": ("part07", "property records"), "p7_investment": ("part07", "investment"), "p7_deal": ("part07", "deal work"),
 "p7_these": ("part07", "These are not"), "p7_competing": ("part07", "competing"), "p7_bars": ("part07", "bars"),
 "p7_youcan": ("part07", "You can be"), "p7_operator2": ("part07", "Operator in Orbit"), "p7_orbit2": ("part07", "Orbit", 2),
 "p7_investigation": ("part07", "under investigation"), "p7_another": ("part07", "another already"), "p7_delivery": ("part07", "moving toward delivery"),
 "p7_aim": ("part07", "The aim"), "p7_visible": ("part07", "visible"), "p7_each": ("part07", "each opportunity"), "p7_right": ("part07", "right next action"),
 # ---- S08 workspace
 "p8_your": ("part08", "Your Proptix workspace"), "p8_strategy": ("part08", "strategy"), "p8_outcome": ("part08", "90-day outcome"),
 "p8_priorities": ("part08", "current priorities"), "p8_opps": ("part08", "active opportunities"), "p8_actions": ("part08", "next actions"),
 "p8_together": ("part08", "together"), "p8_profile": ("part08", "Your profile"), "p8_captured": ("part08", "captured once"), "p8_once": ("part08", "once"),
 "p8_date": ("part08", "kept up to date"), "p8_each": ("part08", "Each property"), "p8_analysis": ("part08", "analysis"), "p8_documents": ("part08", "documents"),
 "p8_status": ("part08", "status"), "p8_milestone": ("part08", "next milestone"), "p8_youractions": ("part08", "Your actions"),
 "p8_specific": ("part08", "specific enough"), "p8_completion": ("part08", "completion"), "p8_as": ("part08", "As workspace features"),
 "p8_available": ("part08", "become available"), "p8_connected": ("part08", "more connected"), "p8_ifa": ("part08", "If a section"),
 "p8_notyet": ("part08", "not yet available"), "p8_continue": ("part08", "continue using"), "p8_tools": ("part08", "current Proptix tools"),
 "p8_support": ("part08", "agreed support process"),
 # ---- S09 weekly rhythm
 "p9_all": ("part09", "all week"), "p9_meetings": ("part09", "meetings"), "p9_active": ("part09", "active Operator"), "p9_start": ("part09", "Start with"),
 "p9_most": ("part09", "most important action"), "p9_make": ("part09", "Make time"), "p9_targeted": ("part09", "targeted"), "p9_research": ("part09", "research"),
 "p9_followup": ("part09", "follow-up"), "p9_use": ("part09", "Use the appropriate"), "p9_session": ("part09", "appropriate session"),
 "p9_decision": ("part09", "a decision"), "p9_second": ("part09", "second view"), "p9_specialist": ("part09", "specialist input"),
 "p9_then": ("part09", "Then review"), "p9_review": ("part09", "review the evidence"), "p9_done": ("part09", "done"), "p9_blocked": ("part09", "blocked"),
 "p9_comes": ("part09", "comes next"), "p9_sustainable": ("part09", "sustainable weekly rhythm"), "p9_burst": ("part09", "burst"),
 "p9_frantic": ("part09", "frantic activity"), "p9_two": ("part09", "two weeks of silence"), "p9_silence": ("part09", "silence"),
 "p9_purpose": ("part09", "The purpose"), "p9_measurable": ("part09", "measurable progress"), "p9_not": ("part09", "not to create"), "p9_reporting": ("part09", "reporting"),
 # ---- S10 right support
 "p10_fastest": ("part10", "The fastest way"), "p10_clear": ("part10", "clear question"), "p10_sourcing": ("part10", "sourcing"),
 "p10_dealclinic": ("part10", "deal clinic"), "p10_strategic": ("part10", "strategic change"), "p10_review": ("part10", "strategy review"),
 "p10_funding": ("part10", "Funding"), "p10_specialist": ("part10", "qualified specialist"), "p10_platform": ("part10", "Platform access"),
 "p10_technical": ("part10", "technical support"), "p10_wherever": ("part10", "Wherever possible"), "p10_record": ("part10", "property record"),
 "p10_assumptions": ("part10", "current assumptions"), "p10_documents": ("part10", "documents you have"), "p10_decision": ("part10", "decision you are"),
 "p10_team": ("part10", "Your support team"), "p10_constraint": ("part10", "real constraint"), "p10_instead": ("part10", "instead of"),
 "p10_reconstructing": ("part10", "reconstructing the background"),
 # ---- S11 first practical action
 "p11_your": ("part11", "Your action"), "p11_simple": ("part11", "intentionally simple"), "p11_open": ("part11", "Open Proptix"),
 "p11_situation": ("part11", "situation and strategy"), "p11_look": ("part11", "Look at"), "p11_experience": ("part11", "experience"),
 "p11_strategy": ("part11", "strategy", 2), "p11_goals": ("part11", "goals"), "p11_financial": ("part11", "broad financial"),
 "p11_targets": ("part11", "target markets"), "p11_current": ("part11", "current opportunities"), "p11_confirm": ("part11", "Confirm what"),
 "p11_update": ("part11", "update what"), "p11_mark": ("part11", "mark anything uncertain"), "p11_discussion": ("part11", "discussion"),
 "p11_youdonot": ("part11", "You do not"), "p11_manufacture": ("part11", "manufacture answers"), "p11_borrowing": ("part11", "borrowing capacity"),
 "p11_funding": ("part11", "funding"), "p11_dealstrategy": ("part11", "deal strategy"), "p11_goal": ("part11", "The goal"),
 "p11_truthful": ("part11", "truthful starting point"), "p11_reliable": ("part11", "reliable information"),
 # ---- S12 before Lesson 2
 "p12_before": ("part12", "Before you move forward"), "p12_explain": ("part12", "explain"), "p12_operator": ("part12", "Operator experience is for"),
 "p12_where": ("part12", "where your property work"), "p12_recorded": ("part12", "recorded"), "p12_ask": ("part12", "ask for help"),
 "p12_review": ("part12", "Review your Proptix profile"), "p12_outstanding": ("part12", "outstanding questions"), "p12_resolve": ("part12", "resolve"),
 "p12_you": ("part12", "You should also"), "p12_one": ("part12", "one near-term action"), "p12_own": ("part12", "own"),
 "p12_estimate": ("part12", "missing estimate"), "p12_clarifying": ("part12", "clarifying"), "p12_capacity": ("part12", "buying capacity"),
 "p12_lesson": ("part12", "In Lesson 2"), "p12_lessonw": ("part12", "Lesson"), "p12_confirm": ("part12", "confirm your strategy"),
 "p12_90": ("part12", "90-day plan"), "p12_realistic": ("part12", "realistic"), "p12_remember": ("part12", "Remember"),
 "p12_measured": ("part12", "measured"), "p12_content": ("part12", "content"), "p12_consume": ("part12", "consume"),
 "p12_building": ("part12", "You are building"), "p12_repeatable": ("part12", "repeatable way"), "p12_decisions": ("part12", "decisions"),
 "p12_move": ("part12", "move forward", 2),
}
out = {}
for k, (part, ph, *n) in ((k, v) if False else (k, v) for k, v in KEYS.items()):
    pass
for k, v in KEYS.items():
    part, ph = v[0], v[1]; nth = v[2] if len(v) > 2 else 1
    s, e = find(part, ph, nth); out[k] = round(s, 3); out[k + "_end"] = round(e, 3)
tl = json.load(open(ROOT / "work/timeline.json"))
js = "// generated by work/scripts/make-hf-timing.py from work/vo-words.json (force-aligned onsets, global seconds)\n"
js += "window.K = " + json.dumps(out, indent=0) + ";\n"
js += "window.PARTS = " + json.dumps({p["part"]: [p["start"], p["end"]] for p in tl["parts"]}) + ";\n"
(ROOT / "hf/timing.js").write_text(js)
print(len(out), "keys")
for k in ("p1_first","p1_existing","p1_same","p1_direction","p1_next","p1_support","p2_execution","p2_both","p1_nextword"): print(k, out[k])

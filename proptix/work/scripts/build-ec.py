"""Generate and run the EffectCraft build: desk home base, cold-open fly-over, product macro.

Writes work/ec/proptix-3d.jsx, runs it with effectcraft-cli and saves work/ec/proptix-3d.ecproj.
Shot times are global timeline seconds (work/timing.md). Re-run after editing SHOTS.
Run with the align venv (numpy):  ~/.cache/hyperframes/align-venv/bin/python -I work/scripts/build-ec.py
"""
import json, math, subprocess, sys
from pathlib import Path
import numpy as np

ROOT = Path(__file__).resolve().parents[2]
EC = "/Users/cob/.local/share/effectcraft/effectcraft-cli-0.24.1-macos-universal/effectcraft-cli"
ART = ROOT / "assets/art"
FPS = 30
DESK_END = float(sys.argv[1]) if len(sys.argv) > 1 else 486.0

# ---------------------------------------------------------------- waveform data (5 voice bands)
def band_envelopes(wav, end):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(wav), "-ac", "1", "-ar", "16000", "-f", "f32le", "-"], capture_output=True).stdout
    x = np.frombuffer(raw, np.float32)
    hop = 16000 // FPS
    n = int(end * FPS)
    win = 1024
    edges = [120, 260, 520, 1000, 2000, 4200]
    freqs = np.fft.rfftfreq(win, 1 / 16000)
    out = np.zeros((5, n))
    for f in range(n):
        seg = x[f * hop: f * hop + win]
        if len(seg) < win:
            seg = np.pad(seg, (0, win - len(seg)))
        S = np.abs(np.fft.rfft(seg * np.hanning(win)))
        for b in range(5):
            m = (freqs >= edges[b]) & (freqs < edges[b + 1])
            out[b, f] = S[m].mean()
    out = 20 * np.log10(out + 1e-6)
    for b in range(5):
        lo, hi = np.percentile(out[b], 25), np.percentile(out[b], 99)
        out[b] = np.clip((out[b] - lo) / (hi - lo + 1e-9), 0, 1)
    # attack fast, release slow (reads as a voice meter)
    sm = np.zeros_like(out)
    for b in range(5):
        v = 0
        for f in range(n):
            t = out[b, f]
            v = v + (t - v) * (0.7 if t > v else 0.18)
            sm[b, f] = v
    return sm

env = band_envelopes(ROOT / "work/audio/narration-0-485.366.wav", DESK_END)

# ---------------------------------------------------------------- desk shots (global seconds)
# name, start, end, cam pos start, cam pos end, poi start, poi end, zoom, aperture
SHOTS = [
    ("D1 establish", 10.60, 15.80, (560, -1150, -3050), (860, -820, -2800), (1000, 520, 420), (1010, 500, 440), 2300, 40),
    ("D2 shoulder", 29.40, 31.10, (1900, 180, -980), (1780, 230, -900), (860, 560, 820), (900, 560, 820), 2000, 70),
    ("D3 notebook", 32.00, 33.50, (-1560, -260, 220), (-1470, -230, 320), (-420, 895, 380), (-380, 895, 420), 2000, 60),
    ("D4 voice puck", 34.40, 36.40, (1900, 420, -1500), (1820, 450, -1420), (1380, 820, -400), (1390, 820, -400), 2300, 75),
    ("D5 push-screen", 37.35, 39.65, (960, 430, -1500), (960, 470, -880), (960, 470, 900), (960, 480, 900), 2100, 55),
    ("D6 three-quarter", 43.10, 47.25, (-820, 0, -1850), (-560, 60, -1700), (1040, 640, 480), (1060, 620, 520), 2300, 44),
    ("D7 close-bubble", 47.25, 51.00, (1480, 330, -1100), (1400, 360, -1000), (840, 560, 760), (860, 560, 760), 2050, 66),
    # ---- S03 five outcomes
    ("D8 s03-open", 91.20, 93.90, (1900, -700, -2600), (1640, -760, -2700), (760, 560, 500), (800, 560, 520), 2300, 30),
    ("D9a sidebar-front", 93.90, 102.2333, (60, 60, -2750), (160, 40, -2700), (60, 400, 900), (160, 400, 900), 1900, 22),
    ("D9b sidebar-high", 102.2333, 110.6333, (1000, -800, -2700), (900, -860, -2650), (60, 520, 800), (100, 520, 800), 1900, 22),
    ("D9c sidebar-low", 110.6333, 122.8667, (-260, 420, -2100), (-140, 400, -2000), (80, 470, 900), (140, 470, 900), 1700, 22),
    ("D10 trophy-edge", 122.8667, 126.00, (1820, 560, -1300), (1820, 560, -1300), (2440, 700, -150), (2440, 700, -150), 2000, 60),
    ("D11a s03-drift", 126.00, 129.3667, (2200, -300, -2300), (2000, -260, -2200), (1000, 520, 600), (990, 500, 640), 2100, 26),
    ("D11b s03-quickly", 129.3667, 131.40, (2000, -260, -2200), (1120, 220, -560), (990, 500, 640), (970, 350, 1046), 2100, 26),
    # ---- S04 one connected environment
    ("D12 s04-push", 138.5333, 144.90, (960, 200, -2300), (960, 300, -1700), (960, 420, 1000), (960, 430, 1000), 2100, 22),
    ("D13 s04-puck", 154.50, 157.7333, (900, 560, -1350), (980, 560, -1300), (1380, 860, -400), (1380, 860, -400), 2200, 75),
    # ---- S05 five Launch lessons
    ("D14 s05-bubble", 195.2333, 196.8667, (-600, -100, -2000), (-520, -80, -1900), (900, 560, 600), (900, 560, 600), 2200, 26),
    # ---- S06 Orbit
    ("D15 s06-participate", 216.8333, 221.4333, (-500, 0, -2100), (-380, 20, -2000), (1000, 560, 600), (1000, 560, 600), 2200, 20),
    # ---- S07 journey layers
    ("D16 s07-bubble", 241.00, 243.4333, (-700, -900, -800), (-640, -880, -700), (-300, 890, 500), (-280, 890, 520), 2000, 60),
    ("D17 s07-example", 266.8333, 273.6667, (2300, -400, -2000), (1900, -380, -2300), (960, 560, 500), (980, 560, 500), 2200, 18),
    # ---- S08 workspace
    ("D19 s08-tools", 312.1333, 315.8667, (1500, 200, -1700), (1350, 260, -1300), (960, 420, 1000), (960, 420, 1000), 2100, 22),
    # ---- S09 weekly rhythm
    ("D20 s09-bubble", 315.8667, 318.50, (-300, 500, -1700), (-200, 480, -1600), (900, 600, 500), (900, 600, 500), 2100, 24),
    ("D20b s09-research", 324.2667, 325.9667, (700, 300, -800), (800, 320, -700), (900, 380, 1046), (920, 380, 1046), 2000, 30),
    # ---- S10 right support
    ("D21 s10-bubble", 355.50, 360.30, (2400, -600, -2200), (2200, -650, -2300), (900, 560, 500), (920, 560, 500), 2200, 18),
    ("D22 s10-bring", 380.4667, 382.9667, (-1400, -100, -1500), (-1300, -80, -1400), (200, 700, 500), (220, 700, 500), 2100, 40),
    # ---- S11 first practical action
    ("D23 s11-pushin", 394.5333, 401.3333, (960, -200, -3200), (960, 330, -330), (960, 470, 900), (960, 376, 1046), 2100, 14),
    ("D24 s11-pullback", 428.80, 433.90, (960, 330, -330), (1300, -300, -2800), (960, 376, 1046), (960, 520, 500), 2100, 14),
    # ---- S12 before Lesson 2, S13 end screen
    ("D25 s12-open", 433.90, 438.2667, (-900, -1100, -2600), (-700, -1150, -2700), (900, 520, 500), (920, 520, 500), 2300, 16),
    ("D26 s12-final", 476.80, 485.40, (960, 20, -2300), (960, -350, -3500), (960, 500, 600), (960, 520, 500), 2100, 16),
]

def v3(t):
    return "[" + ",".join(f"{a:.3f}" for a in t) + "]"

def js_arr(a):
    return "[" + ",".join(f"{x:.4f}" for x in a) + "]"

J = []
w = J.append
w(f'''// generated by work/scripts/build-ec.py — do not edit by hand
var A = "{ART}/";
var W = "{ROOT}/work/";
function imp(p){{ return app.project.importFile(new ImportOptions(new File(p))); }}
function P(l,n){{ return l.property("Transform").property(n); }}
function flat(l, pos, yaw, sc){{ l.threeDLayer = true; P(l,"X Rotation").setValue(-90); P(l,"Position").setValue(pos);
  if (yaw) P(l,"Z Rotation").setValue(yaw); if (sc) P(l,"Scale").setValue([sc,sc,sc]); l.motionBlur = true; return l; }}
function shadows(l, cast){{ var m = l.property("Material Options"); m.property("Casts Shadows").setValue(cast?1:0); m.property("Accepts Shadows").setValue(1); }}
function lin(prop){{ for (var k=1;k<=prop.numKeys;k++){{ try {{ prop.setSpatialTangentsAtKey(k,[0,0,0],[0,0,0]); }} catch(e){{}} }} }}
function easeAll(prop){{ for (var k=1;k<=prop.numKeys;k++){{ var e=new KeyframeEase(0,55); var d = prop.value.length ? prop.value.length : 1; var arr=[]; for(var i=0;i<(prop.propertyValueType==PropertyValueType.ThreeD_SPATIAL||prop.propertyValueType==PropertyValueType.TwoD_SPATIAL?1:d);i++) arr.push(e); try {{ prop.setTemporalEaseAtKey(k, arr, arr); }} catch(err) {{}} }} }}
var NAVY = [0.039,0.078,0.188];
''')

# ---------------- Screen (laptop display): safe Proptix footage + the viewer's cursor
w(f'''
var screen = app.project.items.addComp("Screen", 1520, 950, 1, {DESK_END + 2:.2f}, {FPS});
screen.bgColor = [0.96,0.96,0.98];
var reelItem = imp(W + "footage/screen-reel.mp4");
for (var rp = 0; rp * 120.0 < {DESK_END + 2:.2f}; rp++) {{   // the 120 s privacy-safe reel, looped
  var reel = screen.layers.add(reelItem); reel.startTime = rp * 120.0; reel.name = "screen reel pass " + (rp + 1);
  P(reel,"Scale").setValue([88,88]); P(reel,"Position").setValue([760, 475]);
  var usm = reel.property("Effects").addProperty("Unsharp Mask"); usm.property("Amount").setValue(85); usm.property("Radius").setValue(1.2);
}}
var cur = screen.layers.add(imp(A + "cursor.png")); cur.name = "cursor"; P(cur,"Scale").setValue([32,32]); cur.motionBlur = true;
P(cur,"Anchor Point").setValue([24,16]);
''')
# deterministic wandering cursor path (eases between waypoints, rests in between)
rng = np.random.default_rng(42)
times, vals = [], []
t = 0.0
while t < DESK_END + 2:
    p = (float(rng.uniform(260, 1300)), float(rng.uniform(180, 800)))
    times.append(round(t, 3)); vals.append(p)
    t += float(rng.uniform(1.4, 2.6))
    times.append(round(t, 3)); vals.append(p)
    t += float(rng.uniform(0.5, 0.9))
w("P(cur,'Position').setValuesAtTimes(" + js_arr(times) + ",[" + ",".join(f"[{a:.1f},{b:.1f}]" for a, b in vals) + "]); easeAll(P(cur,'Position'));")

# ---------------- Lid: screen inside the bezel
w(f'''
var lidc = app.project.items.addComp("Lid", 1600, 1040, 1, {DESK_END + 2:.2f}, {FPS});
var sl = lidc.layers.add(screen); P(sl,"Position").setValue([800, 513]);
var bez = lidc.layers.add(imp(A + "laptop-bezel.png"));
''')

# ---------------- DeskMaster
w(f'''
var desk = app.project.items.addComp("DeskMaster", 1920, 1080, 1, {DESK_END:.2f}, {FPS});
desk.bgColor = [0.02,0.035,0.08]; desk.motionBlur = true; desk.shutterAngle = 180; desk.shutterPhase = 0;
var dk = flat(desk.layers.add(imp(A + "desk.png")), [960, 902, 420], 0, 100); dk.name = "desk"; shadows(dk, false);
var base = flat(desk.layers.add(imp(A + "laptop-base.png")), [960, 880, 380], 0, 100); base.name = "laptop base"; shadows(base, true);
var edge = desk.layers.addSolid([0.10,0.12,0.17], "laptop front edge", 1600, 22, 1); edge.threeDLayer = true; P(edge,"Position").setValue([960, 891, -160]); shadows(edge, true);
var sideL = desk.layers.addSolid([0.09,0.10,0.15], "laptop side L", 1080, 22, 1); sideL.threeDLayer = true; P(sideL,"Y Rotation").setValue(90); P(sideL,"Position").setValue([160, 891, 380]);
var sideR = desk.layers.addSolid([0.09,0.10,0.15], "laptop side R", 1080, 22, 1); sideR.threeDLayer = true; P(sideR,"Y Rotation").setValue(-90); P(sideR,"Position").setValue([1760, 891, 380]);
var lid = desk.layers.add(lidc); lid.name = "laptop lid"; lid.threeDLayer = true; lid.motionBlur = true;
P(lid,"Anchor Point").setValue([800, 1040, 0]); P(lid,"Position").setValue([960, 880, 920]); P(lid,"X Rotation").setValue(-14);
lid.property("Material Options").property("Accepts Lights").setValue(0); lid.property("Material Options").property("Casts Shadows").setValue(1);
var dfe = desk.layers.addSolid([0.05,0.08,0.19], "desk front edge", 3400, 46, 1); dfe.threeDLayer = true; P(dfe,"Position").setValue([960, 925, -556]); shadows(dfe, false);
var dre = desk.layers.addSolid([0.04,0.07,0.17], "desk right edge", 1950, 46, 1); dre.threeDLayer = true; P(dre,"Y Rotation").setValue(-90); P(dre,"Position").setValue([2656, 925, 420]); shadows(dre, false);
var nb = flat(desk.layers.add(imp(A + "notebook.png")), [-420, 899, 360], 16, 100); nb.name = "notebook"; shadows(nb, true);
var s1 = flat(desk.layers.add(imp(A + "sticky-lilac.png")), [2180, 899, 160], -9, 100); s1.name = "sticky lilac"; shadows(s1, true);
var s2 = flat(desk.layers.add(imp(A + "sticky-cream.png")), [2330, 898.5, 470], 13, 100); s2.name = "sticky cream"; shadows(s2, true);
var s3 = flat(desk.layers.add(imp(A + "sticky-mist.png")), [120, 899, -620], 7, 100); s3.name = "sticky mist"; shadows(s3, true);
var ky = flat(desk.layers.add(imp(A + "keys.png")), [2000, 899, -420], -24, 95); ky.name = "keys"; shadows(ky, true);
var pk = flat(desk.layers.add(imp(A + "puck.png")), [1380, 898, -400], 0, 100); pk.name = "voice puck"; shadows(pk, true);
// S03 gag: the "100% watched" trophy is offered, then the cursor nudges it off the desk (global seconds)
var tr = desk.layers.add(imp(A + "trophy.png")); tr.name = "trophy (S03 gag)"; tr.threeDLayer = true; tr.motionBlur = true; shadows(tr, true);
tr.inPoint = 122.80; tr.outPoint = 125.60;
P(tr,"Anchor Point").setValue([300, 790, 0]);
P(tr,"Scale").setValuesAtTimes([122.95, 123.22, 123.36], [[50,0,50],[50,55,50],[50,50,50]]);
P(tr,"Y Rotation").setValuesAtTimes([122.95, 123.36, 124.50], [-50, 0, 10]);
P(tr,"Position").setValuesAtTimes([124.52, 124.74, 124.92, 125.30], [[2380,902,-150],[2540,902,-150],[2700,960,-150],[2860,1900,-150]]);
P(tr,"Z Rotation").setValuesAtTimes([124.52, 124.74, 124.92, 125.30], [0, 9, 48, 140]);
easeAll(P(tr,"Scale")); easeAll(P(tr,"Y Rotation"));
var bars = [];
for (var i=0;i<5;i++) {{
  var b = desk.layers.addSolid([0.62,0.45,0.92], "wave bar " + (i+1), 30, 170, 1); b.threeDLayer = true; b.motionBlur = true;
  P(b,"Anchor Point").setValue([15,170,0]); P(b,"Position").setValue([1380 + (i-2)*54, 897, -400]);
  b.property("Material Options").property("Accepts Lights").setValue(0); shadows(b, true);
  bars.push(b);
}}
''')
times = [round(f / FPS, 4) for f in range(env.shape[1])]
for i in range(5):
    vals = [f"[100,{18 + 82 * v:.1f},100]" for v in env[i]]
    w(f"P(bars[{i}],'Scale').setValuesAtTimes({js_arr(times)},[{','.join(vals)}]);")

w('''
var key = desk.layers.addLight("Key light", [960,540]); key.lightType = LightType.SPOT;
P(key,"Position").setValue([-700, -1000, -1100]); P(key,"Point of Interest").setValue([960, 900, 300]);
var ko = key.property("Light Options"); ko.property("Intensity").setValue(118); ko.property("Color").setValue([1,0.96,0.9]);
ko.property("Cone Angle").setValue(80); ko.property("Cone Feather").setValue(70);
ko.property("Casts Shadows").setValue(1); ko.property("Shadow Darkness").setValue(55); ko.property("Shadow Diffusion").setValue(60);
var scr = desk.layers.addLight("Screen spill", [960,540]); scr.lightType = LightType.POINT;
P(scr,"Position").setValue([960, 560, 700]);
var so = scr.property("Light Options"); so.property("Intensity").setValue(42); so.property("Color").setValue([0.72,0.74,1]);
try { so.property("Falloff").setValue(2); so.property("Radius").setValue(300); so.property("Falloff Distance").setValue(1500); } catch(e) {}
var tl8 = desk.layers.addLight("Trophy light (S03)", [960,540]); tl8.lightType = LightType.SPOT;
P(tl8,"Position").setValue([1700, 200, -1300]); P(tl8,"Point of Interest").setValue([2420, 880, -150]);
var to8 = tl8.property("Light Options"); to8.property("Color").setValue([1,0.93,0.86]); to8.property("Cone Angle").setValue(46); to8.property("Cone Feather").setValue(80);
to8.property("Casts Shadows").setValue(1); to8.property("Shadow Darkness").setValue(60); to8.property("Shadow Diffusion").setValue(40);
to8.property("Intensity").setValuesAtTimes([122.70, 122.85, 126.02, 126.10], [0, 85, 85, 0]);
var amb = desk.layers.addLight("Ambient", [960,540]); amb.lightType = LightType.AMBIENT;
amb.property("Light Options").property("Intensity").setValue(40); amb.property("Light Options").property("Color").setValue([0.78,0.82,1]);
var cam = desk.layers.addCamera("Desk camera", [960,540]);
var co = cam.property("Camera Options"); co.property("Depth of Field").setValue(1); co.property("Blur Level").setValue(100);
''')
SCREEN_CENTRE = (960.0, 376.0, 1046.0)   # lid centre: hinge (960,880,920) + 520 up a lid tilted back 14 degrees
FOCUS_SCREEN = {"D1", "D2", "D5", "D6", "D7", "D8", "D9a", "D9b", "D9c", "D11a", "D11b", "D12", "D14", "D15", "D17", "D19", "D20", "D20b", "D21", "D23", "D24", "D25", "D26"}
APERTURE = {"D1": 16, "D2": 30, "D5": 26, "D6": 18, "D7": 30, "D8": 18, "D9a": 16, "D9b": 16, "D9c": 18, "D11a": 18, "D11b": 24, "D12": 22, "D14": 26, "D15": 20, "D17": 18, "D19": 22, "D20": 24, "D20b": 30, "D21": 18, "D23": 14, "D24": 14, "D25": 16, "D26": 16}
def focus_dist(cam, poi, target):
    v = [poi[i] - cam[i] for i in range(3)]; n = math.sqrt(sum(x * x for x in v)); v = [x / n for x in v]
    return sum((target[i] - cam[i]) * v[i] for i in range(3))  # distance to the focal plane through the target
pos_t, pos_v, poi_t, poi_v, zt, zv, ft, fv, at, av = [], [], [], [], [], [], [], [], [], []
holds = []
for name, s, e, ps, pe, qs, qe, zoom, ap in SHOTS:
    e2 = e - 1 / FPS
    for (tt, p, q) in ((s, ps, qs), (e2, pe, qe)):
        pos_t.append(round(tt, 4)); pos_v.append(v3(p)); poi_t.append(round(tt, 4)); poi_v.append(v3(q))
        zt.append(round(tt, 4)); zv.append(f"{zoom}")
        key = name.split()[0]
        fd = focus_dist(p, q, SCREEN_CENTRE) if key in FOCUS_SCREEN else math.dist(p, q)
        ft.append(round(tt, 4)); fv.append(f"{fd:.1f}")
        at.append(round(tt, 4)); av.append(f"{APERTURE.get(key, ap)}")
    holds.append(len(pos_t))  # 1-based index of each shot's end key
w(f"P(cam,'Position').setValuesAtTimes({js_arr(pos_t)},[{','.join(pos_v)}]);")
w(f"P(cam,'Point of Interest').setValuesAtTimes({js_arr(poi_t)},[{','.join(poi_v)}]);")
w(f"co.property('Zoom').setValuesAtTimes({js_arr(zt)},[{','.join(zv)}]);")
w(f"co.property('Focus Distance').setValuesAtTimes({js_arr(ft)},[{','.join(fv)}]);")
w(f"co.property('Aperture').setValuesAtTimes({js_arr(at)},[{','.join(av)}]);")
w("var camProps = [P(cam,'Position'), P(cam,'Point of Interest'), co.property('Zoom'), co.property('Focus Distance'), co.property('Aperture')];")
# hold the camera after each shot's end key (matched by time: keys closer than a frame merge, so parity is unreliable)
ends = [round(e - 1 / FPS, 4) for _, _, e, *_ in SHOTS]
w("var SHOT_ENDS = " + js_arr(ends) + ";")
w("function isEnd(t){ for (var i=0;i<SHOT_ENDS.length;i++){ if (Math.abs(t-SHOT_ENDS[i]) < 0.017) return true; } return false; }")
w("for (var c=0;c<camProps.length;c++){ var pr=camProps[c]; easeAll(pr); if (c<2) lin(pr); for (var k=1;k<=pr.numKeys;k++){ if (isEnd(pr.keyTime(k))) pr.setInterpolationTypeAtKey(k, KeyframeInterpolationType.BEZIER, KeyframeInterpolationType.HOLD); } }")

# ---------------- Cold-open fly-over over an endless wall of lesson thumbnails
w('''
var fly = app.project.items.addComp("Flyover", 1920, 1080, 1, 8.6, 30);
fly.bgColor = [0.02,0.03,0.07]; fly.motionBlur = true; fly.shutterAngle = 180; fly.shutterPhase = 0;
var wallItem = imp(A + "thumbs-wall.png");
var WALLS=[[0,0],[1,0],[2,0],[1,1],[2,1]]; for (var q=0;q<WALLS.length;q++) { var i=WALLS[q][0], j=WALLS[q][1];
  var wl = fly.layers.add(wallItem); wl.name = "wall " + i + "," + j;
  flat(wl, [ (i-1)*9408 + 3000, 900, (j)*6960 + 1500 ], 0, 160);
}
var fc = fly.layers.addCamera("Fly camera", [960,540]);
var fo = fc.property("Camera Options"); fo.property("Depth of Field").setValue(0); // DOF done as a depth-matched tilt-shift in post (render time) fo.property("Blur Level").setValue(100);
P(fc,"Position").setValuesAtTimes([0, 4.466, 4.5, 8.6], [[1800,560,-1600],[2900,540,1500],[6200,-2300,1200],[5500,-1300,2600]]);
P(fc,"Point of Interest").setValuesAtTimes([0, 4.466, 4.5, 8.6], [[2900,880,1500],[4000,875,4600],[5200,900,3600],[5000,900,3900]]);
P(fc,"Z Rotation").setValuesAtTimes([0, 4.466, 4.5, 8.6], [-9,-5,14,7]);
fo.property("Zoom").setValuesAtTimes([0,4.466,4.5,8.6],[1700,1750,2100,2000]);
fo.property("Focus Distance").setValuesAtTimes([0,4.466,4.5,8.6],[1700,1700,3400,2900]);
fo.property("Aperture").setValuesAtTimes([0,4.466,4.5,8.6],[150,150,110,100]);
var fprops=[P(fc,"Position"),P(fc,"Point of Interest"),P(fc,"Z Rotation"),fo.property("Zoom"),fo.property("Focus Distance"),fo.property("Aperture")];
for (var c=0;c<fprops.length;c++){ var pr=fprops[c]; easeAll(pr); if (c<2) lin(pr); pr.setInterpolationTypeAtKey(2, KeyframeInterpolationType.BEZIER, KeyframeInterpolationType.HOLD); }
''')

# ---------------- S02 product macro: real screen recording on a tilted plane
w('''
var mac = app.project.items.addComp("MacroB", 1920, 1080, 1, 6.0, 30);
mac.bgColor = [0.02,0.035,0.08]; mac.motionBlur = true; mac.shutterAngle = 180; mac.shutterPhase = 0;
var mf = mac.layers.add(imp(W + "footage/explorer-macro.mp4")); mf.threeDLayer = true; mf.motionBlur = true;
P(mf,"Scale").setValue([140,140,140]); P(mf,"Y Rotation").setValue(-32); P(mf,"X Rotation").setValue(16); P(mf,"Z Rotation").setValue(-4);
P(mf,"Position").setValue([960,540,600]);
var mc = mac.layers.addCamera("Macro camera", [960,540]);
var mo = mc.property("Camera Options"); mo.property("Depth of Field").setValue(1); mo.property("Blur Level").setValue(100);
P(mc,"Position").setValuesAtTimes([0,6],[[120,380,-1900],[1250,430,-1800]]);
P(mc,"Point of Interest").setValuesAtTimes([0,6],[[700,520,600],[1500,560,700]]);
mo.property("Zoom").setValue(2000); mo.property("Focus Distance").setValuesAtTimes([0,6],[2550,2500]); mo.property("Aperture").setValue(70);
easeAll(P(mc,"Position")); easeAll(P(mc,"Point of Interest")); lin(P(mc,"Position")); lin(P(mc,"Point of Interest"));
''')
w('''
var m4 = app.project.items.addComp("Macro4", 1920, 1080, 1, 7.2, 30);
m4.bgColor = [0.02,0.035,0.08]; m4.motionBlur = true; m4.shutterAngle = 180; m4.shutterPhase = 0;
var m4f = m4.layers.add(imp(W + "footage/screen-reel.mp4")); m4f.startTime = -40.0; m4f.threeDLayer = true; m4f.motionBlur = true;
var m4u = m4f.property("Effects").addProperty("Unsharp Mask"); m4u.property("Amount").setValue(70); m4u.property("Radius").setValue(1.0);
P(m4f,"Scale").setValue([72,72,72]); P(m4f,"Y Rotation").setValue(24); P(m4f,"X Rotation").setValue(6); P(m4f,"Z Rotation").setValue(-2);
P(m4f,"Position").setValue([560,540,500]);
var m4c = m4.layers.addCamera("Macro4 camera", [960,540]);
var m4o = m4c.property("Camera Options"); m4o.property("Depth of Field").setValue(1); m4o.property("Blur Level").setValue(100);
P(m4c,"Position").setValuesAtTimes([0,7.2],[[760,400,-1950],[900,430,-1880]]);
P(m4c,"Point of Interest").setValuesAtTimes([0,7.2],[[1000,540,500],[1080,545,520]]);
m4o.property("Zoom").setValue(2000); m4o.property("Focus Distance").setValuesAtTimes([0,7.2],[2420,2380]); m4o.property("Aperture").setValue(45);
easeAll(P(m4c,"Position")); easeAll(P(m4c,"Point of Interest")); lin(P(m4c,"Position")); lin(P(m4c,"Point of Interest"));
''')
w('''
// S08 workspace tour: privacy-safe reel 50.0-63.2 s with the viewer's cursor touring it, on a tilted plane
var t8 = app.project.items.addComp("Tour8", 1920, 1080, 1, 13.2, 30);
t8.bgColor = [0.96,0.96,0.98];
var t8f = t8.layers.add(imp(W + "footage/screen-reel.mp4")); t8f.startTime = -50.0;
var t8u = t8f.property("Effects").addProperty("Unsharp Mask"); t8u.property("Amount").setValue(70); t8u.property("Radius").setValue(1.0);
var t8c = t8.layers.add(imp(A + "cursor.png")); t8c.name = "cursor"; P(t8c,"Scale").setValue([36,36]); P(t8c,"Anchor Point").setValue([24,16]); t8c.motionBlur = true;
P(t8c,"Position").setValuesAtTimes([0, 3.2, 3.8, 5.0, 5.5, 6.3, 6.8, 7.9, 8.45, 9.9, 10.45, 13.2],
  [[1500,860],[330,375],[330,375],[880,170],[880,170],[1420,250],[1420,250],[1560,640],[1560,640],[250,470],[250,470],[420,560]]);
easeAll(P(t8c,"Position"));
var m8 = app.project.items.addComp("Macro8", 1920, 1080, 1, 13.2, 30);
m8.bgColor = [0.02,0.035,0.08]; m8.motionBlur = true; m8.shutterAngle = 180; m8.shutterPhase = 0;
var m8l = m8.layers.add(t8); m8l.threeDLayer = true; m8l.motionBlur = true;
P(m8l,"Scale").setValue([128,128,128]); P(m8l,"Y Rotation").setValue(-26); P(m8l,"X Rotation").setValue(14); P(m8l,"Z Rotation").setValue(3);
P(m8l,"Position").setValue([960,560,600]);
var m8c = m8.layers.addCamera("Macro8 camera", [960,540]);
var m8o = m8c.property("Camera Options"); m8o.property("Depth of Field").setValue(1); m8o.property("Blur Level").setValue(100);
P(m8c,"Position").setValuesAtTimes([0,13.2],[[-200,330,-1700],[1500,420,-1650]]);
P(m8c,"Point of Interest").setValuesAtTimes([0,13.2],[[600,520,600],[1350,560,640]]);
m8o.property("Zoom").setValue(2000); m8o.property("Focus Distance").setValuesAtTimes([0,13.2],[2350,2350]); m8o.property("Aperture").setValue(60);
easeAll(P(m8c,"Position")); easeAll(P(m8c,"Point of Interest")); lin(P(m8c,"Position")); lin(P(m8c,"Point of Interest"));
''')
w(f'app.project.save(new File("{ROOT}/work/ec/proptix-3d.ecproj"));\n"built";')

jsx = ROOT / "work/ec/proptix-3d.jsx"
jsx.write_text("\n".join(J))
r = subprocess.run([EC, "script", str(jsx)], capture_output=True, text=True)
print(r.stdout[-800:], r.stderr[-1500:])
json.dump({"shots": [{"name": s[0], "start": s[1], "end": s[2]} for s in SHOTS]}, open(ROOT / "work/ec/desk-shots.json", "w"), indent=1)

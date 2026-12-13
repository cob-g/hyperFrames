var c = app.project.items.addComp("T3", 1920, 1080, 1, 4, 30);
var s = c.layers.addSolid([1,1,1], "S", 100, 100, 1);
var p = s.property("Transform").property("Position");
var out = [];
try { p.setValuesAtTimes([0,1,2],[[0,0],[100,0],[200,0]]); out.push("setValuesAtTimes ok n="+p.numKeys); } catch(e){ out.push("setValuesAtTimes ERR "+e); }
try { p.setInterpolationTypeAtKey(2, KeyframeInterpolationType.BEZIER, KeyframeInterpolationType.HOLD); out.push("interp ok "+p.keyOutInterpolationType(2)); } catch(e){ out.push("interp ERR "+e); }
try { var e1 = new KeyframeEase(0, 80); p.setTemporalEaseAtKey(1, [e1], [e1]); out.push("ease ok"); } catch(e){ out.push("ease ERR "+e); }
try { out.push("val@1.5="+p.valueAtTime(1.5,false)); } catch(e){ out.push("valueAtTime ERR "+e); }
var sc = s.property("Transform").property("Scale");
try { sc.expression = "[100, 100]"; out.push("expr ok"); } catch(e){ out.push("expr ERR "+e); }
try { s.motionBlur = true; c.motionBlur = true; c.shutterAngle = 180; out.push("mb ok"); } catch(e){ out.push("mb ERR "+e); }
try { var pc = app.project.items.addComp("Inner", 400, 300, 1, 4, 30); var L = c.layers.add(pc); L.threeDLayer = true; L.property("Material Options").property("Accepts Lights").setValue(0); out.push("precomp+material ok"); } catch(e){ out.push("precomp ERR "+e); }
try { var f = new File("/Users/cob/HyperFrames/proptix/work/ec/test/x.txt"); f.open("r"); out.push("File read ok: "+f.read().length); f.close(); } catch(e){ out.push("File ERR "+e); }
try { s.timeRemapEnabled = true; out.push("timeRemap ok"); } catch(e){ out.push("timeRemap ERR "+e); }
out.join(" | ");

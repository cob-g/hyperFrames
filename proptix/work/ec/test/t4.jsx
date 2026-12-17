var c = app.project.items.addComp("T4", 400, 300, 1, 2, 30);
var s = c.layers.addSolid([1,1,1], "S", 100, 100, 1);
var out=[];
try { var fx = s.property("Effects").addProperty("Unsharp Mask"); out.push("added "+fx.name+" props "+fx.numProperties); for (var i=1;i<=fx.numProperties;i++) out.push(fx.property(i).name); } catch(e){ out.push("ERR "+e); }
out.join(" | ");

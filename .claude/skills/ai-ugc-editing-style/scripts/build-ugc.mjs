#!/usr/bin/env node
// ai-ugc-editing-style builder: ugc-plan.json -> index.html (+ freeze still, flash blocks, font, EDL.md).
// Usage (from anywhere): node <skill>/scripts/build-ugc.mjs <project-dir> [--plan ugc-plan.json]
// The project dir must be a HyperFrames project (index.html, hyperframes.json) with the clips in place.
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { execFileSync } from "node:child_process";
import { loadPlan, usFloor, fmt, round6 } from "./lib-plan.mjs";

const args = process.argv.slice(2);
const dir = path.resolve(args[0] || ".");
const planFile = args.includes("--plan") ? args[args.indexOf("--plan") + 1] : "ugc-plan.json";
const P = loadPlan(dir, planFile);
const { plan, fps, B, segs, byId, end } = P;
const F = (n) => `${n} * F`;
const us = (frames) => usFloor(frames, fps);
const tsec = (frames) => fmt(us(frames));

// ---------- assets: font, flash blocks, freeze stills ----------
fs.mkdirSync(path.join(dir, "assets/fonts"), { recursive: true });
const fontDst = path.join(dir, "assets/fonts/Figtree-Variable-latin.woff2");
if (!fs.existsSync(fontDst)) {
  const cache = path.join(os.homedir(), ".cache/hyperframes/fonts/figtree");
  const pick = fs.existsSync(cache) ? fs.readdirSync(cache).find((f) => f.startsWith("500-normal")) : null;
  if (!pick) throw new Error("Figtree not in ~/.cache/hyperframes/fonts/figtree. Run any `npx hyperframes render` once (it caches fonts) or copy a Figtree woff2 to assets/fonts/Figtree-Variable-latin.woff2");
  fs.copyFileSync(path.join(cache, pick), fontDst);
}

const compDir = path.join(dir, "compositions");
fs.mkdirSync(compDir, { recursive: true });
const flashSegs = segs.filter((s) => s.in === "flash");
let flashSrc = path.join(compDir, "editorial-flash-overlay.html");
if (flashSegs.length) {
  const cached = path.join(compDir, ".editorial-flash-overlay.registry.html");
  if (!fs.existsSync(cached)) {
    if (!fs.existsSync(flashSrc)) {
      console.log("installing registry block editorial-flash-overlay ...");
      execFileSync("npx", ["hyperframes", "add", "editorial-flash-overlay", "--dir", dir, "--no-clipboard", "--json"], { cwd: dir, stdio: "inherit" });
    }
    fs.renameSync(flashSrc, cached); // keep the pristine block hidden so lint sees only the namespaced copies
  }
  flashSrc = cached;
  const pristine = fs.readFileSync(flashSrc, "utf8");
  flashSegs.forEach((s, k) => {
    const id = `flash-${s.id.toLowerCase()}`;
    const pre = `ef${k}`;
    // The block finds its host with closest("[data-composition-id]") -> its OWN root, and uses fixed element ids.
    // Two instances therefore need their own composition id AND their own element ids, or the second never animates.
    const out = pristine
      .replace("<!-- hyperframes-registry-item: editorial-flash-overlay -->", `<!-- hyperframes-registry-item: editorial-flash-overlay (namespaced copy: ${id}) -->`)
      .replace('data-composition-id="editorial-flash-overlay"', `data-composition-id="${id}"`)
      .replace('id="editorial-flash-overlay"', `id="${id}-root"`)
      .replaceAll("#ef-", `#${pre}-`)
      .replaceAll('id="ef-', `id="${pre}-`)
      .replace('getElementById("ef-flash")', `getElementById("${pre}-flash")`)
      .replace('data-width="1920"', `data-width="${plan.width}"`)
      .replace('data-height="1080"', `data-height="${plan.height}"`)
      .replace("width: 1920px;", `width: ${plan.width}px;`)
      .replace("height: 1080px;", `height: ${plan.height}px;`);
    fs.writeFileSync(path.join(compDir, `${id}.html`), out);
  });
}

fs.mkdirSync(path.join(dir, "assets/stills"), { recursive: true });
for (const s of segs.filter((x) => x.freeze)) {
  const clipFile = path.join(dir, plan.clips[s.clip].file);
  s.still = `assets/stills/${s.clip}_f${s.src}.png`;
  execFileSync("ffmpeg", ["-nostdin", "-v", "error", "-y", "-i", clipFile, "-vf", `select=eq(n\\,${s.src})`, "-frames:v", "1", path.join(dir, s.still)]);
}

// ---------- markup ----------
const esc = (t) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const segMarkup = segs.map((s, i) => {
  const st = us(s.start), du = us(s.end) - st;
  const comment = `<!-- ${s.id}  ${(s.start / fps).toFixed(3)}-${(s.end / fps).toFixed(3)}  ${s.clip} src ${s.src}-${s.src + s.len - 1}  [${s.in}${s.freeze ? " + freeze" : ""}${s.push ? " + push" : ""}]${s.note ? ": " + esc(s.note) : ""} -->`;
  const w = `w-${s.id.toLowerCase()}`, id = s.id.toLowerCase();
  if (s.freeze)
    return `      ${comment}
      <div class="wrap" id="${w}">
        <img id="${id}" class="clip" src="${s.still}" alt="" data-start="${fmt(st)}" data-duration="${fmt(du)}" data-track-index="0" />
      </div>`;
  return `      ${comment}
      <div class="wrap" id="${w}">
        <video id="${id}" src="${plan.clips[s.clip].file}" data-start="${fmt(st)}" data-duration="${fmt(du)}"
          data-media-start="${round6(s.src / fps)}" data-track-index="0" muted playsinline></video>
      </div>`;
}).join("\n");

const flashMarkup = flashSegs.map((s, k) => {
  const id = `flash-${s.id.toLowerCase()}`;
  const start = round6(s.start / fps - 0.58 - 1 / fps); // block hit at 0.58 s, wash peaks 1 frame later -> peak hides the cut
  return `      <div id="${id}" class="flash-host" data-composition-id="${id}"
        data-composition-src="compositions/${id}.html"
        data-start="${start}" data-duration="1" data-track-index="${4 + k}" data-width="${plan.width}" data-height="${plan.height}"></div>`;
}).join("\n");

let overlayMarkup = "";
const fc = plan.fitCheck, fcSeg = fc && byId[fc.segment];
if (plan.caption) {
  const capEnd = plan.caption.until ? byId[plan.caption.until].start : end;
  overlayMarkup += `
      <!-- opening caption (native text sticker), held until ${plan.caption.until || "the end"} -->
      <div id="cap" class="clip caption" data-start="0" data-duration="${tsec(capEnd)}" data-track-index="3">
        <div class="caption-text" id="cap-text">${esc(plan.caption.text)}</div>
      </div>`;
}
if (fc) {
  overlayMarkup += `
      <!-- fit check: one sticker per beat in ${fcSeg.id}; right column (clear of the cup / left-side props and the action rail) -->
      <div id="fit" class="clip fit" data-start="${tsec(fcSeg.start)}" data-duration="${fmt(us(fcSeg.end) - us(fcSeg.start))}" data-track-index="6">
        <div class="fit-title" id="fit-title">${esc(fc.title || "fit check")}</div>
${fc.items.map((t, i) => `        <div class="pill" id="p${i + 1}"><span class="tick">✓</span><span>${esc(t)}</span></div>`).join("\n")}
      </div>`;
}
const HEART = '<path d="M50 90 C 20 66, 0 48, 0 27 C 0 11, 12 0, 27 0 C 37 0, 45 6, 50 14 C 55 6, 63 0, 73 0 C 88 0, 100 11, 100 27 C 100 48, 80 66, 50 90 Z"/>';
if (plan.likes) {
  const fz = byId[plan.likes.segment];
  overlayMarkup += `
      <!-- double-tap like on the "photo" freeze -->
      <div id="likes" class="clip likes" data-start="${tsec(fz.start + 1)}" data-duration="${fmt(us(fz.start + 24) - us(fz.start + 1))}" data-track-index="7">
        <svg class="heart" id="h1" viewBox="0 0 100 92" aria-hidden="true">${HEART}</svg>
        <svg class="heart small" id="h2" viewBox="0 0 100 92" aria-hidden="true">${HEART}</svg>
        <svg class="heart small" id="h3" viewBox="0 0 100 92" aria-hidden="true">${HEART}</svg>
      </div>`;
}
if (plan.prompt) {
  const pf = byId[plan.prompt.from];
  const pStart = pf.freeze ? pf.start + 1 : pf.start;
  const txt = esc(plan.prompt.text).replace(/(👇|⬇️|👀)\s*$/u, '<span class="point" id="point">$1</span>');
  overlayMarkup += `
      <!-- closing comment prompt: bookends the opening caption, held to the last frame -->
      <div id="ask" class="clip caption" data-start="${tsec(pStart)}" data-duration="${fmt(us(end) - us(pStart))}" data-track-index="8">
        <div class="caption-text" id="ask-text">${txt}</div>
      </div>`;
}

// ---------- timeline ----------
const tlLines = [];
const L = (s) => tlLines.push("      " + s);
if (plan.caption) L(`tl.fromTo("#cap-text", { opacity: 0 }, { opacity: 1, duration: 0.2, ease: "power1.out" }, 0);`);
L(`function whip(outSel, inSel, at, dir, fromScale) {
        tl.fromTo(outSel, { scale: fromScale, x: 0, filter: "blur(0px)" },
          { scale: 1.16, x: -70 * dir, filter: "blur(14px)", duration: 4 * F, ease: "power3.in", immediateRender: false }, at - 4 * F);
        tl.fromTo(inSel, { scale: 1.16, x: 70 * dir, filter: "blur(14px)" },
          { scale: 1, x: 0, filter: "blur(0px)", duration: 5 * F, ease: "power3.out" }, at);
      }`);
segs.forEach((s, i) => {
  const w = `"#w-${s.id.toLowerCase()}"`;
  const prev = segs[i - 1];
  const pw = prev ? `"#w-${prev.id.toLowerCase()}"` : null;
  const prevScale = prev && prev.push ? 1.06 : 1;
  L(`// ---- ${s.id} @ frame ${s.start}: ${s.in}${s.freeze ? " (freeze)" : ""} ----`);
  switch (s.in) {
    case "open":
      L(`tl.fromTo(${w}, { scale: 1.04 }, { scale: 1, duration: 1.2, ease: "power2.out" }, 0);`);
      break;
    case "flash":
      if (prev && !prev.push && !s.freeze) L(`tl.to(${pw}, { scale: 1.035, duration: 0.12, ease: "power3.in" }, ${F(s.start)} - 0.12);`);
      if (s.freeze) L(`tl.fromTo(${w}, { scale: 1.0 }, { scale: 1.05, duration: ${s.len} * F, ease: "sine.out" }, ${F(s.start)});`);
      else L(`tl.fromTo(${w}, { scale: 1.1 }, { scale: 1, duration: 0.42, ease: "power3.out" }, ${F(s.start)});`);
      break;
    case "whip":
      L(`whip(${pw}, ${w}, ${F(s.start)}, ${s.whipDir}, ${prevScale});`);
      if (plan.caption && plan.caption.until === s.id) {
        L(`tl.to("#cap-text", { opacity: 0, duration: 4 * F, ease: "power2.in" }, ${F(s.start)} - 4 * F);`);
        L(`tl.set("#cap-text", { opacity: 0 }, ${F(s.start)});`);
      }
      break;
    case "punch":
      L(`tl.fromTo(${w}, { scale: 1.07 }, { scale: 1, duration: 0.3, ease: "power3.out" }, ${F(s.start)});`);
      break;
    case "vwhip":
      L(`tl.fromTo(${pw}, { y: 0, scale: ${prevScale}, filter: "blur(0px)" },
        { y: -170, scale: 1.16, filter: "blur(16px)", duration: 4 * F, ease: "power3.in", immediateRender: false }, ${F(s.start)} - 4 * F);`);
      L(`tl.fromTo(${w}, { y: 170, scale: 1.16, filter: "blur(16px)" },
        { y: 0, scale: 1, filter: "blur(0px)", duration: 6 * F, ease: "power3.out" }, ${F(s.start)});`);
      break;
    case "resume":
      L(`tl.fromTo(${w}, { scale: 1.05 }, { scale: 1, duration: 0.5, ease: "power2.inOut" }, ${F(s.start)});`);
      break;
    case "cut":
      break;
  }
  if (plan.caption && plan.caption.until === s.id && s.in !== "whip") {
    L(`tl.to("#cap-text", { opacity: 0, duration: 4 * F, ease: "power2.in" }, ${F(s.start)} - 4 * F);`);
    L(`tl.set("#cap-text", { opacity: 0 }, ${F(s.start)});`);
  }
  if (s.push) {
    const next = segs[i + 1];
    const pushEnd = next && next.in === "vwhip" ? s.end - 4 : s.end;
    L(`tl.fromTo(${w}, { scale: 1 }, { scale: 1.06, duration: ${pushEnd - (s.start + 2 * B)} * F, ease: "sine.in", immediateRender: false }, ${F(s.start + 2 * B)});`);
  }
});
if (fc) {
  L(`// ---- fit check: title, then one pill per beat ----`);
  L(`tl.fromTo("#fit-title", { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.25, ease: "power2.out" }, ${F(fcSeg.start + 4)});`);
  L(`[${fc.items.map((_, i) => `["#p${i + 1}", ${fcSeg.start + B * (i + 1)}]`).join(", ")}].forEach(([sel, f]) => {
        tl.fromTo(sel, { opacity: 0, scale: 0.55, x: 24 }, { opacity: 1, scale: 1, x: 0, duration: 0.28, ease: "back.out(2.2)" }, f * F);
        tl.fromTo(sel + " .tick", { scale: 0, rotation: -40 }, { scale: 1, rotation: 0, duration: 0.22, ease: "back.out(3)" }, f * F + 0.06);
      });`);
  const next = segs[fcSeg.index + 1];
  if (next && next.in === "vwhip") {
    L(`tl.fromTo("#fit", { y: 0, opacity: 1, filter: "blur(0px)" },
        { y: -170, opacity: 0, filter: "blur(10px)", duration: 4 * F, ease: "power3.in", immediateRender: false }, ${F(fcSeg.end)} - 4 * F);`);
  } else {
    L(`tl.fromTo("#fit", { opacity: 1 }, { opacity: 0, duration: 4 * F, ease: "power2.in", immediateRender: false }, ${F(fcSeg.end)} - 4 * F);`);
  }
  L(`tl.set("#fit", { opacity: 0 }, ${F(fcSeg.end)});`);
}
if (plan.likes) {
  const fz = byId[plan.likes.segment];
  L(`// ---- double-tap hearts as the freeze flash clears ----`);
  L(`const HT = ${F(fz.start + 1)};`);
  L(`tl.fromTo("#h1", { scale: 0, rotation: -14, opacity: 1 }, { scale: 1.18, rotation: -8, duration: 0.14, ease: "back.out(2.5)" }, HT);`);
  L(`tl.to("#h1", { scale: 1, duration: 0.1, ease: "power2.out" }, HT + 0.14);`);
  L(`tl.to("#h1", { y: -150, scale: 0.85, opacity: 0, duration: 0.45, ease: "power2.in" }, HT + 0.45);`);
  L(`[["#h2", 2, 12], ["#h3", 4, -16]].forEach(([sel, d, rot]) => {
        tl.fromTo(sel, { scale: 0, rotation: rot, opacity: 1 }, { scale: 1, duration: 0.16, ease: "back.out(2.5)" }, HT + d * F);
        tl.to(sel, { y: -190, opacity: 0, duration: 0.55, ease: "power1.in" }, HT + 0.3 + d * F);
      });`);
}
if (plan.prompt) {
  const pf = byId[plan.prompt.from];
  const pStart = pf.freeze ? pf.start + 1 : pf.start;
  L(`// ---- closing prompt ----`);
  L(`tl.fromTo("#ask-text", { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.22, ease: "power2.out" }, ${F(pStart)} + 0.025);`);
  L(`if (document.getElementById("point")) tl.fromTo("#point", { y: 0 }, { y: 10, duration: 0.18, ease: "sine.inOut", yoyo: true, repeat: 3 }, ${F(pStart)} + 0.425);`);
}

const capTop = plan.captionTop ?? 250;
const html = `<!doctype html>
<!-- GENERATED by ai-ugc-editing-style/scripts/build-ugc.mjs from ${planFile}. Edit the plan and rebuild. -->
<html
  lang="en"
  data-resolution="portrait"
  data-composition-variables='[
    {"id":"showText","type":"boolean","label":"Show text + interactive layers","default":true}
  ]'
>
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=${plan.width}, height=${plan.height}" />
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.14.2/dist/gsap.min.js"></script>
    <style>
      @font-face {
        font-family: "Figtree";
        src: url("assets/fonts/Figtree-Variable-latin.woff2") format("woff2");
        font-weight: 300 900;
        font-style: normal;
      }
      @font-face {
        font-family: "Apple Color Emoji";
        src: local("Apple Color Emoji");
      }
      * { margin: 0; padding: 0; box-sizing: border-box; }
      html, body { margin: 0; width: ${plan.width}px; height: ${plan.height}px; overflow: hidden; background: #000; }
      .wrap { position: absolute; inset: 0; width: ${plan.width}px; height: ${plan.height}px; overflow: hidden; z-index: 1; transform-origin: 50% 42%; }
      .wrap video, .wrap img { position: absolute; inset: 0; width: ${plan.width}px; height: ${plan.height}px; object-fit: cover; }
      .flash-host { position: absolute; inset: 0; z-index: 8; pointer-events: none; }
      .caption {
        position: absolute; inset: 0; z-index: 6; display: flex; flex-direction: column; align-items: center;
        justify-content: flex-start; width: 100%; height: 100%; padding: ${capTop}px 90px 0; box-sizing: border-box;
      }
      .caption-text {
        font-family: "Figtree", "Apple Color Emoji", sans-serif; font-weight: 500; font-size: 52px; line-height: 1.2;
        letter-spacing: -0.005em; color: #f7f2ea; text-align: center; text-transform: lowercase; max-width: 900px;
        text-shadow: 0 1px 2px rgba(10, 8, 12, 0.7), 0 2px 10px rgba(10, 8, 12, 0.55), 0 0 26px rgba(10, 8, 12, 0.5), 0 0 48px rgba(10, 8, 12, 0.35);
      }
      .fit {
        position: absolute; inset: 0; z-index: 6; display: flex; flex-direction: column; align-items: flex-end;
        justify-content: flex-start; gap: 16px; width: 100%; height: 100%;
        padding: ${plan.fitCheckTop ?? 930}px 150px 0 64px; /* right edge at x 930: clear of the platform action rail */
        box-sizing: border-box;
      }
      .fit-title {
        font-family: "Figtree", sans-serif; font-weight: 600; font-size: 40px; letter-spacing: 0.01em; color: #f7f2ea;
        text-shadow: 0 1px 2px rgba(10, 8, 12, 0.7), 0 0 22px rgba(10, 8, 12, 0.55); margin: 0 6px 4px 0;
      }
      .pill {
        display: inline-flex; align-items: center; gap: 14px; padding: 12px 26px 12px 14px; border-radius: 999px;
        background: rgba(247, 242, 234, 0.95); color: #1c1214; font-family: "Figtree", "Apple Color Emoji", sans-serif;
        font-weight: 600; font-size: 36px; line-height: 1; box-shadow: 0 6px 22px rgba(10, 8, 12, 0.35); transform-origin: 100% 50%;
      }
      .tick {
        display: inline-flex; align-items: center; justify-content: center; width: 44px; height: 44px; border-radius: 50%;
        background: ${plan.accent ?? "#5a1626"}; color: #f7f2ea; font-size: 26px; font-weight: 700;
      }
      .likes { position: absolute; inset: 0; z-index: 9; pointer-events: none; }
      .heart {
        position: absolute; width: 280px; height: 258px; left: ${plan.heartAt?.[0] ?? 500}px; top: ${plan.heartAt?.[1] ?? 930}px;
        fill: #ff2d55; filter: drop-shadow(0 8px 24px rgba(10, 8, 12, 0.45)); transform-origin: 50% 60%;
      }
      .heart.small { width: 120px; height: 110px; }
      #h2 { left: ${(plan.heartAt?.[0] ?? 500) - 120}px; top: ${(plan.heartAt?.[1] ?? 930) + 220}px; }
      #h3 { left: ${(plan.heartAt?.[0] ?? 500) + 290}px; top: ${(plan.heartAt?.[1] ?? 930) - 50}px; }
      .point { display: inline-block; }
      /* clean version (--variables '{"showText":false}'): the runtime owns .clip visibility, so hide the insides */
      .no-text .caption-text, .no-text .fit, .no-text .likes { display: none; }
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="${fmt(us(end))}" data-fps="${fps}"
      data-width="${plan.width}" data-height="${plan.height}">
      <!-- ${esc(plan.title)} ${plan.version || ""}. Grid: beat = ${B} frames, bar = ${B * 4} frames; ${end} frames. Frame-exact; see EDL.md -->

${segMarkup}

      <!-- soundtrack: original song (make-song.mjs) + SFX + per-segment source ambience (mix-ugc.mjs) -->
      <audio id="mix" src="assets/audio/master.wav" data-start="0" data-duration="${fmt(us(end))}" data-track-index="2" data-volume="1"></audio>

${flashMarkup}
${overlayMarkup}
    </div>

    <script>
      window.__timelines = window.__timelines || {};
      const overrides = window.__hfVariables || {};
      const declared = (window.__hyperframes && window.__hyperframes.getVariables && window.__hyperframes.getVariables()) || {};
      const showText = "showText" in overrides ? overrides.showText !== false : declared.showText !== false;
      if (showText === false) document.getElementById("root").classList.add("no-text");

      const F = 1 / ${fps};
      const tl = gsap.timeline({ paused: true });

${tlLines.join("\n")}

      window.__timelines["main"] = tl;
    </script>
  </body>
</html>
`;
fs.writeFileSync(path.join(dir, "index.html"), html);

// ---------- EDL ----------
const row = (s) => `| ${s.id} | ${s.start}–${s.end - 1} (${(s.start / fps).toFixed(3)}–${(s.end / fps).toFixed(3)}) | ${s.clip} | ${s.freeze ? `still of frame ${s.src}` : `${s.src}–${s.src + s.len - 1} (${(s.src / fps).toFixed(3)}–${((s.src + s.len) / fps).toFixed(3)})`} | ${s.in}${s.push ? " + push" : ""} | ${s.note || ""} |`;
const edl = `# ${plan.title}: Edit Decision List (${plan.version || "v1"})

Generated by \`build-ugc.mjs\` from \`${planFile}\`. ${plan.width}×${plan.height}, ${fps} fps, ${end} frames (${(end / fps).toFixed(3)} s).
Grid: beat = ${B} frames, bar = ${B * 4} frames. Last frame = ${end - 1}.

| Seg | Timeline frames (s) | Clip | Source frames (s) | In | Beat |
|---|---|---|---|---|---|
${segs.map(row).join("\n")}

Clips: ${Object.entries(plan.clips).map(([k, v]) => `\`${k}\` = \`${v.file}\``).join(", ")}.
${plan.caption ? `\nCaption: \`${plan.caption.text}\` from 0 to ${plan.caption.until ? `${plan.caption.until} (frame ${byId[plan.caption.until].start})` : "the end"}.` : ""}
${fc ? `Fit check (${fcSeg.id}): ${fc.items.map((t, i) => `"${t}" @ ${fcSeg.start + B * (i + 1)}`).join(", ")}.` : ""}
${plan.likes ? `Double-tap hearts at frame ${byId[plan.likes.segment].start + 1}.` : ""}
${plan.prompt ? `Prompt \`${plan.prompt.text}\` from ${plan.prompt.from} to the last frame.` : ""}
`;
fs.writeFileSync(path.join(dir, "EDL.md"), edl);
console.log(`built index.html + EDL.md: ${segs.length} segments, ${end} frames (${(end / fps).toFixed(3)} s), ${flashSegs.length} flash(es)`);

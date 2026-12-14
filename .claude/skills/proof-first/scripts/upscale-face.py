"""Upscale the facecam crop (assets/media/cam.mp4, ~200 px) 4x with Real-ESRGAN's compact general model, locally.

Why: the presenter's bubble in a screen recording is only ~200 px wide. The bubble itself shows it at that size, but
the `coldopen` face shot and the `outro` put it in a 400-440 px circle, where a plain browser upscale looks soft
(owner, Ryan batch 1 #02: "it's a little blurry"). This model sharpens edges and texture without inventing a new
face (it is not a face-restoration model), so he still looks like himself.

Usage (the kit's alignment venv has torch; the model is 4.9 MB, Apache-2.0, from the Real-ESRGAN releases):
  mkdir -p ~/.cache/hyperframes/models/realesrgan && curl -sSL -o ~/.cache/hyperframes/models/realesrgan/realesr-general-x4v3.pth \
      https://github.com/xinntao/Real-ESRGAN/releases/download/v0.2.5.0/realesr-general-x4v3.pth
  ~/.cache/hyperframes/align-venv/bin/python -I .claude/skills/proof-first/scripts/upscale-face.py <project>
Writes assets/media/cam-hd.mp4 (4x, same frame count and timing; the audio is not copied) and sets plan.cam.hd in
proof-plan.json, which faceCircle (coldopen face, outro) uses. The base bubble keeps cam.mp4.
"""
import json, os, subprocess, sys, time

import numpy as np
import torch
import torch.nn as nn
import torch.nn.functional as F

args = sys.argv[1:]
if not args or args[0] in ("-h", "--help"):
    sys.exit(__doc__)
P = args[0]
opt = lambda k, d=None: args[args.index(k) + 1] if k in args else d
MODEL = os.path.expanduser(opt("--model", "~/.cache/hyperframes/models/realesrgan/realesr-general-x4v3.pth"))
if not os.path.exists(MODEL):
    sys.exit(f"missing model {MODEL}: see the download line in this file's docstring")


class SRVGGNetCompact(nn.Module):   # Real-ESRGAN's compact net (realesr-general-x4v3: 64 feat, 32 convs, PReLU, x4)
    def __init__(self, feat=64, convs=32, up=4):
        super().__init__()
        self.up = up
        body = [nn.Conv2d(3, feat, 3, 1, 1), nn.PReLU(num_parameters=feat)]
        for _ in range(convs):
            body += [nn.Conv2d(feat, feat, 3, 1, 1), nn.PReLU(num_parameters=feat)]
        body += [nn.Conv2d(feat, 3 * up * up, 3, 1, 1)]
        self.body = nn.ModuleList(body)
        self.upsampler = nn.PixelShuffle(up)

    def forward(self, x):
        out = x
        for layer in self.body:
            out = layer(out)
        return self.upsampler(out) + F.interpolate(x, scale_factor=self.up, mode="nearest")


sd = torch.load(MODEL, map_location="cpu", weights_only=True)
sd = sd.get("params_ema", sd.get("params", sd))
net = SRVGGNetCompact()
net.load_state_dict(sd, strict=True)
dev = "mps" if torch.backends.mps.is_available() else "cpu"
net = net.eval().to(dev)

src = os.path.join(P, "assets/media/cam.mp4")
dst = os.path.join(P, "assets/media/cam-hd.mp4")
pr = json.loads(subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
                                "stream=width,height,r_frame_rate", "-of", "json", src], capture_output=True, text=True).stdout)["streams"][0]
w, h, fr = pr["width"], pr["height"], pr["r_frame_rate"]
W2, H2 = w * 4, h * 4
dec = subprocess.Popen(["ffmpeg", "-v", "error", "-i", src, "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE)
enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W2}x{H2}", "-r", fr, "-i", "-",
                        "-c:v", "libx264", "-crf", "15", "-preset", "medium", "-pix_fmt", "yuv420p", "-movflags", "+faststart", dst],
                       stdin=subprocess.PIPE)
fsz, n, t0, B = w * h * 3, 0, time.time(), 16
with torch.no_grad():
    while True:
        buf = dec.stdout.read(fsz * B)
        if not buf:
            break
        k = len(buf) // fsz
        x = torch.from_numpy(np.frombuffer(buf[:k * fsz], np.uint8).reshape(k, h, w, 3).copy()).to(dev)
        x = x.permute(0, 3, 1, 2).float() / 255.0
        y = net(x).clamp(0, 1).mul(255).round().byte().permute(0, 2, 3, 1).cpu().numpy()
        enc.stdin.write(y.tobytes())
        n += k
        if n % 1600 < B:
            print(f"  {n} frames, {n / (time.time() - t0):.0f} fps", flush=True)
enc.stdin.close(); enc.wait(); dec.wait()
print(f"wrote {dst}: {n} frames at {W2}x{H2} in {time.time() - t0:.0f} s")
pf = os.path.join(P, "proof-plan.json")
if not os.path.exists(pf):   # ryan-reels split stage: set face.src in split-plan.json to assets/media/cam-hd.mp4
    print("no proof-plan.json: done (" + dst + ")")
    sys.exit(0)
plan = json.load(open(pf))
plan.setdefault("cam", {})["hd"] = "assets/media/cam-hd.mp4"
json.dump(plan, open(pf, "w"), indent=1, ensure_ascii=False)
print("proof-plan.json: cam.hd set (faceCircle uses it)")
